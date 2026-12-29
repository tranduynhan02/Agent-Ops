# T02 — MCP architecture

## Bài làm

MCP server [server.js](./server.js) dùng SDK chính thức, chạy bằng **stdio**, cung cấp công cụ `search_issues` chỉ tìm trong ba issue giả lập tại chỗ, không kết nối GitHub và không dùng credential. [client.js](./client.js) là MCP client thật: khởi chạy server, kết nối, discover tools/resources/prompts, gọi tool và kiểm tra kết quả.

```powershell
cd T02
npm ci
npm test
npm run demo
```

Kết quả thực tế: [log client JSON](./evidence/client-run.json); [ảnh log](./evidence/client-run.png). Ảnh là ảnh chụp file JSON do client chạy thật ghi ra, hiển thị bằng browser; không phải ảnh giao diện MCP client tương tác. Client trả hai issue có `login`, tổng 2. Test tích hợp còn xác nhận `limit: 1` và input rỗng trả `isError`.

## Kiến trúc

```text
Host (chương trình client.js)
  └─ MCP Client (SDK): discover và gọi tool
       └─ stdio / JSON-RPC
            └─ MCP Server (server.js)
                 └─ fixture issue cố định, read-only
```

Trong ví dụ này host và client nằm cùng chương trình; server là process con riêng. Đây là client SDK chạy bằng Node, không tuyên bố đã tích hợp server này vào VS Code/Copilot.

- **Tool** là hành động client có thể gọi, ở đây `search_issues`, input có schema và kết quả.
- **Resource** cung cấp dữ liệu theo URI để đọc; ví dụ `fixture://issues/info` mô tả bộ giả lập.
- **Prompt** là template thông điệp có thể lấy về; ví dụ `summarize-issues`, không tự chạy model.
- **stdio** phù hợp server local do host khởi chạy và quản lý process. **Streamable HTTP** phù hợp server truy cập qua mạng/nhiều client; cần thêm xác thực, TLS, kiểm soát truy cập và vận hành. Bài này chỉ triển khai, chạy và test stdio; HTTP là giải thích, chưa triển khai hay test.

## Giới hạn

Không có phép đo độ chính xác model chọn tool từ tập prompt, không gọi model trong demo, không thao tác trên issue GitHub thật. T03 bổ sung policy host và thử từ chối, không biến fixture này thành connector production.
