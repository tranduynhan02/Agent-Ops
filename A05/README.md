# A05 — Context engineering

## Quyết định và phép đo

Dùng cùng fixture CI giả lập, cùng system prefix và cùng câu hỏi. Chạy hai **session Copilot độc lập**: lượt trước có 60 dòng kết quả tool cũ *giả lập*, lượt sau loại các dòng cũ và giữ evidence hiện tại. Các dòng này được đưa trực tiếp vào prompt; đây không phải trace tool cũ được hệ thống tự xóa.

[`measurement.json`](./measurement.json) lưu response và `assistant.usage` thực:

| Lượt | Input tokens | Output tokens |
| --- | ---: | ---: |
| Trước | 1.432 | 40 |
| Sau | 106 | 47 |

Input giảm 1.326 token (92,6%) trong phép thử này. Cả hai câu trả lời nêu đúng Node ≥20 so với Node 18.20.8; đây không phải kiểm chứng rằng mọi ngữ cảnh được rút gọn vẫn giữ đủ thông tin. Không so sánh giá hay tính cache hit từ các con số này.

Quyết định được giữ ngoài hội thoại: chỉ sử dụng fixture của case hiện tại cho chẩn đoán, không mang các kết quả cũ không liên quan; không chạy CI thật hay tự thay đổi cấu hình. [A02](../A02/checkpoint.json) cũng lưu trạng thái và kết quả của bước chẩn đoán.

```powershell
node A05\measure.mjs
```

Trần token 8.000 chưa phải hard cap. Chưa chứng minh nạp tool theo nhu cầu, tự động compaction ở 70–80% cửa sổ context hay cache hit. Chưa có tool lưu long-term memory phân scope; không tự đánh đạt DoD 10/13 từ phép thử này.
