# A06 — Guardrails và completion gate

Demo tái sử dụng [guard T03](../T03/guard.mjs): host quyết định `allow/ask/deny` bằng policy, không dựa vào prompt; tool `delete_issue` bị deny, `export_report` cần phê duyệt và không được gọi nếu không duyệt. MCP server fixture chỉ cung cấp `search_issues`. [Log thực](./guard-run.json) ghi các quyết định trong lượt chạy.

[`gate.mjs`](./gate.mjs) là completion gate **của demo riêng**, chặn nếu chưa đọc, chưa kiểm tra xác định hoặc còn phê duyệt chờ; sau khi đọc fixture và kiểm tra kết quả, demo thử cả hai trạng thái pending. `pendingApproval: false` là dữ liệu mô phỏng, **không phải xác nhận của người thật**. Gate này chưa tích hợp vào session Copilot A01, chưa chứng minh phê duyệt người thật hay write sau phê duyệt. Không có xóa/ghi thực, và policy không áp dụng cho các tool nằm ngoài host demo.

```powershell
node --test A06\gate.test.mjs T03\test\permissions.test.mjs
node A06\demo.mjs
```
