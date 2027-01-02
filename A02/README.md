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

## Replan và idempotency trên fixture

[`durable.ts`](./durable.ts) là demo bổ sung độc lập: plan TypeScript có `StepId`, trạng thái và `done_when`; chẩn đoán thiếu evidence được ghi `failed` và chèn bước `collect_evidence`. Điều kiện hoàn tất được kiểm bằng nội dung fixture hoặc đọc lại report.

[`durable-run.json`](./durable-run.json) ghi lượt chạy: lỗi mô phỏng trước commit làm transaction rollback, process mới tiếp tục, sau đó retry cùng `(run_id, step_id)` không tạo bản ghi thứ hai. Report giả lập và checkpoint đều nằm trong **cùng một SQLite transaction**, khóa chính là `(run_id, step_id)`. Đây là lỗi được ném và rollback có chủ đích, không phải thử tắt máy hay kill process.

[`crash-run.json`](./crash-run.json) ghi thêm hai lần host dùng `Stop-Process` theo PID của chính child demo: trước commit thì transaction rollback, còn sau commit thì retry không tạo report thứ hai. Mỗi child chỉ làm việc với SQLite tạm của bài.

```powershell
node --test A02\durable.test.mjs
node A02\durable-demo.mjs
node A02\crash-demo.mjs
```

Demo chạy bằng Node có hỗ trợ `node:sqlite` và TypeScript type stripping; test chạy với Node 26. Chưa có static type checker trong repository, nên chưa xác nhận type-check.

## Giới hạn

- Checkpoint được lưu **sau** khi mỗi bước trả kết quả; nếu process mất giữa lần gọi model và lúc ghi checkpoint, lần chạy sau có thể gọi model lại. Chưa chứng minh exactly-once hoặc idempotency cho side effect thực.
- Chưa có cơ chế khóa cho nhiều process cùng resume; demo chỉ chạy tuần tự.
- Flow `start`/`resume` ban đầu chưa tích hợp replan hoặc SQLite; demo mới là luồng giả lập riêng, replan theo quy tắc cố định, không phải model tự lập kế hoạch.
- Idempotency chỉ được chứng minh cho report giả lập nằm cùng transaction SQLite, không bao trùm model call, filesystem hay dịch vụ bên ngoài; không khẳng định exactly-once cho side effect thực hoặc khi mất điện.
