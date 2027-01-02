# A06 — Guardrails và completion gate

Demo tái sử dụng [guard T03](../T03/guard.mjs): host quyết định `allow/ask/deny` bằng policy, không dựa vào prompt; tool `delete_issue` bị deny, `export_report` cần phê duyệt và không được gọi nếu không duyệt. MCP server fixture chỉ cung cấp `search_issues`. [Log thực](./guard-run.json) ghi các quyết định trong lượt chạy.

[`gate.mjs`](./gate.mjs) là completion gate của demo, chặn nếu chưa đọc, chưa kiểm tra xác định hoặc còn phê duyệt chờ. Trong `demo.mjs`, trạng thái duyệt là giả lập.

## Người dùng duyệt thao tác fixture

Ngày 2027-01-02, người dùng đã xác nhận trong cuộc hội thoại cho phép **chỉ sửa fixture CI trong thư mục tạm** từ Node 18 sang 20; không có quyền sửa CI thật. `human-demo.mjs` dùng một Copilot SDK session riêng và custom tool chỉ có thể sửa fixture tạm đó. Hook `onPreToolUse` chặn khi host chưa nhận quyết định duyệt, và handler kiểm tra lại.

- [`human-denied.json`](./human-denied.json): model thật gọi tool, hook từ chối, fixture không đổi và gate không hoàn tất.
- [`human-approved.json`](./human-approved.json): sau quyết định của người dùng, host truyền `--approved`, model thật gọi tool, fixture tạm được đổi; đọc lại và gate đạt.

Host truyền quyết định bằng tham số dòng lệnh sau khi người dùng xác nhận; đây **không phải hệ thống xác thực/phê duyệt chống giả mạo**, không ràng buộc quyết định UI tự động với process và không áp dụng cho tool ngoài session demo. Không xóa hay sửa CI thật. Gate chưa tích hợp vào A01.

```powershell
node --test A06\gate.test.mjs A06\fixture-change.test.mjs T03\test\permissions.test.mjs
node A06\demo.mjs
node A06\human-demo.mjs --not-approved
# Chỉ chạy sau khi người dùng duyệt fixture tạm:
node A06\human-demo.mjs --approved
```
