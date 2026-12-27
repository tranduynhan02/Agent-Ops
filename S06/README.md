# S06 — Skill instructions: workflows & feedback loops

Skill [test-case-design](../.github/skills/test-case-design/SKILL.md) quy định
các bước đọc yêu cầu, soạn ca, validate, sửa tối đa hai vòng và dừng báo lỗi
nếu vẫn thất bại. [Yêu cầu](requirement.md) là dữ liệu giả lập.

## Một lần chạy thực tế

Ngày 27-12-2026, yêu cầu Copilot Fusion · Standard trong phiên cloud repository
thiết kế ca từ [bản nháp thiếu trường](draft-invalid.json). Agent tự kích hoạt
skill, chạy validator trước khi sửa, tạo bản nháp mới rồi kiểm tra lại.

1. [Trước khi sửa](before.png): `case 1: expected must be a non-empty string`,
   exit code 1.
2. Agent bổ sung trường, ca hợp lệ, biên và không hợp lệ.
   [draft-fixed.json](draft-fixed.json) được chép lại từ diff agent tạo trong
   workspace phiên cloud; bản nháp gốc được giữ nguyên để tái lập lỗi.
3. [Sau khi sửa](after.png): `Valid test case draft: 9 cases`, exit code 0;
   validator tests 2/2 đạt. Đây là một vòng sửa, dưới giới hạn hai vòng.

Từ gốc repo có thể chạy `node --test S06\validator.test.js` và
`node .github\skills\test-case-design\scripts\validate.js S06\draft-fixed.json`.
Validator chỉ kiểm tra cấu trúc, không chứng minh hành vi hệ thống thực hay
tính đầy đủ của test. Yêu cầu chưa làm rõ các dạng nhập có khoảng trắng.
