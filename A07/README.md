# A07 — Subagent đọc trace CI giả lập

## Brief

Phân công `ci-log-worker` (general-purpose, context riêng) chỉ đọc `A03/results-v2.json` và tóm tắt các trial `grade.pass=false`: JSON gồm `totalTrials`, `failedCount` và `failures` với case, trial, stop reason, answer, grade. Không sửa file, truy cập mạng hay dữ liệu khác; không suy đoán. Đây là yêu cầu trong brief, **không chứng minh sandbox hoặc quyền công cụ bị khóa**.

Ban đầu worker được giao đọc fixture `node-version`; sau đó cùng worker được yêu cầu xử lý bảng trial dài hơn. Không chạy song song các việc phụ thuộc nhau. Không ghi ID session hay thông tin đăng nhập.

## Log và kiểm chứng

[`worker-result.json`](./worker-result.json) là nội dung worker trả về cho lượt phân tích bảng. Agent chính chạy [`verify.mjs`](./verify.mjs) để đối chiếu số lượng và từng trường với dữ liệu nguồn; không coi output worker là nguồn sự thật. Worker báo 15 trial, hai thất bại: node-version trial 3 và registry-timeout trial 2. Chi tiết giới hạn grader và timeout xem [A03](../A03/README.md).

```powershell
node A07\verify.mjs
```

Demo chứng minh phân công một lượt đọc/tóm tắt và kiểm chứng; không đo token tiết kiệm, không chứng minh độ an toàn toàn hệ thống hay bất kỳ thay đổi CI thực.
