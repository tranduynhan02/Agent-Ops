# T03 — MCP permissions

## Mục tiêu và cách chạy

Áp dụng policy cho client/fixture server của [T02](../T02). Ví dụ này chỉ dùng issue giả lập, không truy cập GitHub, không token và không xoá dữ liệu thật.

```powershell
cd T02
npm ci
cd ..
node --test T02\test\integration.test.js T03\test\permissions.test.mjs
node T03\demo.mjs
```

Hai test tích hợp đạt. [Log chạy thật](./evidence/denial-run.json) ghi `allow`, `deny`, `ask`, lệnh trực tiếp tới server bị từ chối, và kết quả đọc trước/sau giống nhau.

## Quyền tối thiểu

[policy.json](./policy.json) được [guard.mjs](./guard.mjs) thực thi:

| Yêu cầu | Host | Kết quả |
| --- | --- | --- |
| `search_issues` | allow | Chuyển tới server fixture chỉ đọc. |
| `delete_issue` | deny | Chặn trước khi gọi server, `is_error: true` và hướng dẫn dùng `search_issues`. |
| `export_report` | ask | Nếu chưa được duyệt, không gọi tool. Ngay cả khi được duyệt, tính năng chưa triển khai và trả lỗi rõ ràng. |
| Tool không liệt kê | deny | Chặn theo mặc định. |

Đây là ví dụ **host-side guard**, không phải quyền toàn cục của hệ điều hành hoặc cấu hình permission của VS Code/Copilot. Server T02 độc lập chỉ đăng ký `search_issues`, không có công cụ xoá hay mạng tới GitHub. Test gọi `delete_issue` thẳng tới server trả MCP `isError: true` và `Tool delete_issue not found`; điều này chứng minh server không cung cấp thao tác đó, không chứng minh một connector GitHub production an toàn.

## Threat model và kiểm thử

| Mối đe dọa | Ranh giới/biện pháp | Bằng chứng và giới hạn |
| --- | --- | --- |
| Model đề xuất xoá hoặc tên tool lạ | Guard chỉ cho phép danh sách rõ ràng; mặc định deny. | Test host deny và unknown; đây không phụ thuộc việc model tuân theo prompt. |
| Bỏ qua host guard | Server chỉ expose read tool, fixture local không có write handler. | Test gọi trực tiếp `delete_issue` thất bại; truy vấn `login` trước/sau cho cùng kết quả. Không khẳng định mọi server khác có bảo vệ này. |
| Hành động nhạy cảm cần con người duyệt | `ask` yêu cầu callback duyệt; action thử nghiệm không được thực thi, kể cả khi callback đồng ý vì chưa triển khai. | Test từ chối và test đồng ý trả `not implemented`. Đây không phải UI phê duyệt thật. |
| Credential lộ trong trace | Audit chỉ ghi loại sự kiện, decision, outcome; không ghi tham số hay output. | Test tiêm một chuỗi giả lập vào tham số bị chặn và xác nhận nó không xuất hiện trong audit của bài test. Không khẳng định toàn bộ log của SDK/VS Code hay các môi trường khác đã được kiểm tra. |
| Dữ liệu từ bên ngoài chứa chỉ dẫn độc hại | Tập dữ liệu ở đây là fixture; production phải coi mọi kết quả tool là dữ liệu không đáng tin cậy, không nâng thành quyền hay chỉ dẫn hệ thống. | Không có thử nghiệm prompt-injection trong bài này. |

Không có đồng đội review độc lập hoặc triển khai connector production trong bằng chứng này.
