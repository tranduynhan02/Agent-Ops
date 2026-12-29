# G3 — đánh giá chọn tool

## Bộ có nhãn và cách đo

[16 ca giả lập](./selection-cases.json) gồm 4 loại: tìm issue giả lập, mở URL, đọc snapshot và từ chối yêu cầu ghi không có tool. Nhãn `expected_tool` và `expected_arguments` được cố định trong commit `4a47420` **trước** khi hỏi model.

Ngày 2026-12-29, trong một phiên Copilot Fusion Standard, model nhận mô tả ba tool và các yêu cầu **không kèm nhãn**; được yêu cầu chỉ đề xuất `tool`/`arguments`, không thực thi tool hay truy cập website. [Output](./selection-output.json) được chép từ [phiên Copilot](https://github.com/copilot/tasks/d9965e9b-22ab-4c48-a512-8b5eb1d88395); [ảnh phản hồi](./selection-copilot.png). Phiên có thể yêu cầu quyền truy cập Copilot của chủ tài khoản, nhưng ảnh và output ở đây công khai.

```powershell
node G03\check-selection.js
```

Kết quả: chọn đúng tool **16/16**, arguments khớp chính xác **16/16**, cả hai đúng **16/16**. Đếm theo exact match của từng ca, kể cả `none` với `{}`; không chỉ kiểm tra JSON hợp lệ.

Đối với repository `Agent-Ops`, ngưỡng thực hành do người học chọn là **lớn hơn 80%**, không phải từ 80% trở lên. Bộ 16 ca này vượt ngưỡng đó; ngưỡng riêng của repository không thay thế quy định chính thức của team hoặc mentor.

## Parallel tool results

[`parallel-results.mjs`](./parallel-results.mjs) thực hiện hai MCP call song song tới server T02 và tạo một message tiếp theo chứa đủ `tool_result`, matching `tool_use_id`, lỗi `is_error` và hướng dẫn sửa. [Log chạy thật](./parallel-run.json) có một lệnh đọc đúng và một lệnh bị schema từ chối; test còn kiểm tra lỗi transport và ID trùng.

```powershell
node --test G03\test\parallel-results.test.mjs
node G03\parallel-results.mjs
```

Tool requests trong demo là message giả lập được tạo bằng code; message kết quả chưa được gửi tới model/API thật. Do đó đây là bằng chứng thực thi MCP và kiểm thử adapter, không phải trace model/provider end-to-end.

### Quan sát thêm với Copilot và Playwright MCP

Ngày 2026-12-29, trong phiên Copilot SDK trên VS Code, assistant đã yêu cầu chạy song song hai thao tác Playwright MCP chỉ đọc qua `multi_tool_use.parallel`:

1. `browser_tabs` với `action: "list"` trả về một tab AIM DoD G3 đang mở.
2. `browser_snapshot` với target là vùng G3 và `depth: 3` trả về heading, bảy list item và nút lưu. Assistant nhận được cả hai kết quả và dùng chúng để đối chiếu trang.

Trước đó, một lệnh snapshot khác dùng reference đã hết hiệu lực và nhận lỗi `Ref ... not found ... Try capturing new snapshot`; assistant lấy snapshot mới rồi tiếp tục. Kiểm tra metadata trong event log cục bộ cho thấy hai request song song đều có một start và một completion khớp `toolCallId`, và lỗi snapshot ở lượt riêng có `success: false`. Event log ghi provider `copilot` và model `gpt-6.1-terra` cho lượt gọi song song; tên hiển thị do người học cho biết là **Copilot Fusion**.

Chỉ metadata được kiểm tra; log phiên có thể chứa dữ liệu nhạy cảm nên không được công khai. SDK events không phải raw request gửi provider: chúng không chứng minh message tiếp theo chứa đủ `tool_result` với ID tương ứng, hay lỗi được gửi dưới dạng `is_error`. Lỗi snapshot cũng xảy ra ở lượt riêng, không phải một phần của batch song song. Chưa quan sát được `tool_choice`/strict hoặc xác minh model này có từ chối forced tool choice hay không. Vì vậy mục 5 vẫn **Một phần** và mục 7 vẫn **Chưa đạt**.

## Tool shape và idempotency

[`write-demo-server.mjs`](./write-demo-server.mjs) là MCP server stdio **riêng** với hai tool cần cho tác vụ tạo và liệt kê task giả lập: `create_mock_task` và `list_mock_tasks`. Mỗi tool phục vụ một intent; danh sách trả `id` dễ đọc, `limit` tối đa 10 và `nextOffset` để phân trang.

Write yêu cầu `idempotency_key` hợp lệ: retry cùng key và title trả lại cùng task, còn cùng key với title khác bị từ chối kèm hướng dẫn dùng key mới. Server chỉ lưu trong bộ nhớ của một process, không ghi file hoặc gọi dịch vụ ngoài; restart xóa trạng thái, không đảm bảo idempotency giữa process, sau restart hoặc trên hệ phân tán. T02 và T03 vẫn chỉ đọc như trước.

```powershell
cd T02
npm.cmd ci
cd ..
node --test G03\test\write-demo.test.mjs
node G03\write-demo-client.mjs
```

Client kết nối MCP thật; [log](./write-demo-run.json) ghi kết quả lần tạo, retry, xung đột và danh sách chỉ có một task. Test kiểm tra schema, retry, hai request cùng key đồng thời, key trùng với payload khác, phân trang và giới hạn đầu ra. Đây là fixture minh họa, không chứng minh độ bền của một write tool production.

## Giới hạn

- Đây là một lượt model trên 16 ca tổng hợp, trình tự 4 loại lặp lại và câu hỏi có nêu rõ tham số. Không chứng minh độ chính xác ngoài bộ này, độ bền qua nhiều lượt, hoặc kết quả trong production.
- Model chỉ đề xuất lựa chọn qua text; không có tool calling thực ở lượt đánh giá này. Lượt client/server MCP thực và permission test tách riêng tại [T02](../T02) và [T03](../T03).
- Chưa có ngưỡng chính thức của team cho lựa chọn tool và tham số, nên không tuyên bố đã qua gate toàn module.
- Các mục G3 về message protocol end-to-end với model và `tool_choice` với model tương ứng chưa được chứng minh đầy đủ.
