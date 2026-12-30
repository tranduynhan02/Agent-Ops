# A04 — Runtime và tool belt

## Runtime cho agent CI

Dùng Copilot SDK thay vì tự xây inference loop: SDK xử lý model/tool loop và phát events; [cấu hình A01](../A01/run.mjs) bổ sung giới hạn, hook và thống kê. Tool belt chỉ gồm `read_ci_evidence` (fixture chỉ đọc) và `escalate_to_human` (kết thúc để yêu cầu người xử lý); các tool khác không nằm trong allowlist. Tool fixture dùng `skipPermission` vì không có side effect; các permission request khác được trả `denied-by-rules`. Đây là cấu hình của session demo, không thay đổi quyền toàn cục của Copilot/VS Code.

[Log A01](../A01/normal-run.json) xác nhận model thật đã gọi tool đọc và nhận kết quả. A01 cũng ghi rõ token limit chưa phải hard cap.

## Plan/execute mode cho MCP fixture

[`mode-guard.mjs`](./mode-guard.mjs) là ví dụ host **riêng**, tái sử dụng guard T03 và MCP server T02, không phải hook được gắn vào SDK A01:

| Mode | Tool | Kết quả |
| --- | --- | --- |
| plan | `search_issues` | Cho phép đọc fixture |
| plan | `export_report` | Chặn trước khi gọi server |
| execute | `export_report` | Hỏi qua callback; không duyệt thì chặn |
| execute | `export_report`, callback đồng ý | Vẫn không thực thi vì write chưa được triển khai |
| execute | `delete_issue` hoặc tool lạ | Deny theo policy T03 |

[Log thực tế](./mode-run.json) và test dùng MCP client/server stdio; callback đồng ý/từ chối là **giả lập**, không phải phiên duyệt của người thật. Không có thao tác write/delete thật. Do đó demo cho thấy ranh giới plan/execute và từ chối, nhưng chưa chứng minh phê duyệt UI thực, thực thi write sau phê duyệt hay guard tích hợp vào session Copilot A01.

```powershell
cd T02
npm.cmd ci
cd ..
node --test A04\test\mode-guard.test.mjs T03\test\permissions.test.mjs
node A04\demo.mjs
```
