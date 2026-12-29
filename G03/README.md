# G3 — đánh giá chọn tool

## Bộ có nhãn và cách đo

[16 ca giả lập](./selection-cases.json) gồm 4 loại: tìm issue giả lập, mở URL, đọc snapshot và từ chối yêu cầu ghi không có tool. Nhãn `expected_tool` và `expected_arguments` được cố định trong commit `4a47420` **trước** khi hỏi model.

Ngày 2026-12-29, trong một phiên Copilot Fusion Standard, model nhận mô tả ba tool và các yêu cầu **không kèm nhãn**; được yêu cầu chỉ đề xuất `tool`/`arguments`, không thực thi tool hay truy cập website. [Output](./selection-output.json) được chép từ [phiên Copilot](https://github.com/copilot/tasks/d9965e9b-22ab-4c48-a512-8b5eb1d88395); [ảnh phản hồi](./selection-copilot.png). Phiên có thể yêu cầu quyền truy cập Copilot của chủ tài khoản, nhưng ảnh và output ở đây công khai.

```powershell
node G03\check-selection.js
```

Kết quả: chọn đúng tool **16/16**, arguments khớp chính xác **16/16**, cả hai đúng **16/16**. Đếm theo exact match của từng ca, kể cả `none` với `{}`; không chỉ kiểm tra JSON hợp lệ.

## Giới hạn

- Đây là một lượt model trên 16 ca tổng hợp, trình tự 4 loại lặp lại và câu hỏi có nêu rõ tham số. Không chứng minh độ chính xác ngoài bộ này, độ bền qua nhiều lượt, hoặc kết quả trong production.
- Model chỉ đề xuất lựa chọn qua text; không có tool calling thực ở lượt đánh giá này. Lượt client/server MCP thực và permission test tách riêng tại [T02](../T02) và [T03](../T03).
- Chưa có ngưỡng chính thức của team cho lựa chọn tool và tham số, nên không tuyên bố đã qua gate toàn module.
- Các mục G3 về message protocol (parallel results/matching IDs), tool shape có write idempotency, và `tool_choice` với model tương ứng chưa được chứng minh đầy đủ.
