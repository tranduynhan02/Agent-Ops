# A08 — Observability và failure taxonomy

[`traces.json`](./traces.json) trích 15 trial Copilot thực từ [A03 v2](../A03/results-v2.json), giữ events tool/usage, model, tổng thời gian và stop reason. Trace ID là mã **tạo lại từ case + trial**, không phải ID trace do SDK phát. Độ trễ là tổng thời gian run, không phải từng tool. Run không nhận `usage` được ghi `null`, không suy là không dùng token. Không có token/chi phí hoặc ID tool nếu runtime không báo.

| Thất bại quan sát được | Evidence | Ca kiểm tra |
| --- | --- | --- |
| Grader false negative: không nhận `Node ≥20` dù nội dung đúng về version | node-version trial 3; `natural_finish`, `correct=false` | Test tái hiện lỗi grader v2; **chưa sửa**, test qua là tái hiện đúng lỗi, không phải grader đúng |
| Chạm giới hạn thời gian | registry-timeout trial 2; `time_limit`, không nhận usage | Test xác nhận run thiếu kết quả/tool evidence không được chấm pass |

Hai ca trong [`regression.test.mjs`](./regression.test.mjs) dựa trên lỗi thực đã gặp trong A03 v2. Không tuyên bố bao phủ mọi failure mode. Dữ liệu là fixture tổng hợp; việc thu trace mới cho mỗi run, timing từng tool, phân loại các lỗi tương lai và giám sát production chưa được triển khai.

```powershell
node A08\trace.mjs
node --test A08\regression.test.mjs
```
