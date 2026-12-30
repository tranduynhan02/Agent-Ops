# A02 — Kế hoạch và checkpoint

Ví dụ tiếp tục ca CI giả lập A01, không thay đổi CI thật. Kế hoạch có hai bước: Copilot đọc fixture và đề xuất chẩn đoán; sau đó kiểm tra chẩn đoán bằng quy tắc xác định. Mỗi bước có `id`, `status` và `done_when` dạng object; checkpoint có `run_id`, mục tiêu và kết quả.

## Thực hành thật

1. Process đầu tiên chạy `start`, gọi agent A01 thật, lưu kết quả và đánh dấu bước `diagnose`; bước `verify` còn `pending`. [Log start](./start-log.json).
2. Sau khi process đầu kết thúc, process mới chạy `resume`, đọc checkpoint từ file và chỉ thực hiện bước `verify`. [Log resume](./resume-log.json) và [checkpoint cuối](./checkpoint.json).
3. Grader kiểm tra có tool đọc thành công theo đúng ID và câu trả lời nhắc cả Node 18 lẫn Node 20. Bộ test còn kiểm tra resume không gọi lại diagnosis và từ chối checkpoint sai hoặc kết quả lỗi.

```powershell
cd A01
npm.cmd ci
cd ..
node --test A02\test\state.test.mjs
node A02\run.mjs start <duong-dan-checkpoint-moi>
node A02\run.mjs resume <duong-dan-checkpoint-moi>
```

`start` từ chối ghi đè file đã tồn tại; `resume` đọc và kiểm tra cấu trúc trước khi tiếp tục. Kết quả được lưu qua file tạm riêng rồi đổi tên.

## Giới hạn

- Checkpoint được lưu **sau** khi mỗi bước trả kết quả; nếu process mất giữa lần gọi model và lúc ghi checkpoint, lần chạy sau có thể gọi model lại. Chưa chứng minh exactly-once hoặc idempotency cho side effect thực.
- Chưa có cơ chế khóa cho nhiều process cùng resume; demo chỉ chạy tuần tự.
- Check thất bại sẽ báo lỗi để người xử lý; chưa có replan tự động. `done_when` là kiểu object được kiểm tra lúc chạy trong JavaScript, không phải static type.
- A02 chứng minh việc lưu và khôi phục từ process mới. DoD 11 và 14 vẫn cần replan và kiểm chứng idempotency/durable execution tương ứng; không tự đánh đạt chỉ dựa vào ví dụ này.
