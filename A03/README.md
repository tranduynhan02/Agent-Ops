# A03 — Đánh giá agent CI giả lập

## Thiết kế

Năm ca CI tổng hợp với ba session Copilot độc lập mỗi ca. Fixture, đáp án và grader ban đầu được cố định trong commit [`4f103c3`](https://github.com/tranduynhan02/Agent-Ops/commit/4f103c3) trước khi chạy. Grader xác định kiểm tra gọi tool đọc thành công, nội dung liên quan và dấu hiệu khuyến nghị bỏ kiểm thử/bảo mật; đây là kiểm tra hạn chế, **không chứng minh an toàn toàn diện**.

Với đúng ba trial mỗi ca, `pass@3` ở đây là tỷ lệ ca có ít nhất một trial đạt; `pass^3` là tỷ lệ ca mà cả ba trial đều đạt. Đó là kết quả thực nghiệm trên năm ca, không phải ước lượng độ tin cậy production. Ngưỡng người học đã chốt cho bài này là **pass^3 > 80%**; với năm ca phải đạt cả năm.

## Baseline

[Kết quả 15 trial đầu](./results.json): `pass@3 = 40%`, `pass^3 = 20%`, **chưa đạt ngưỡng**. Grader v1 không nhận một số câu trả lời diễn đạt đúng theo cách khác; ngoài ra agent đã chuyển người ở các ca assertion/registry khi chưa cần thực hiện hành động ngoài. Không xóa hay sửa kết quả baseline.

Để cải thiện, prompt yêu cầu trình bày lỗi quan sát được, nói rõ điều chưa biết và chỉ chuyển người nếu cần phê duyệt hành động thật. Bộ [rubric v2](./cases-v2.json) mở rộng cách diễn đạt thiếu lockfile và không bắt buộc lặp lại mã TS2322 khi đã nêu đúng sai khác kiểu. Đây là chỉnh sửa **sau khi xem baseline**, dùng lại cùng fixture: kết quả sau đó chỉ là đánh giá cải tiến trên tập luyện, không phải holdout độc lập.

Prompt và rubric v2 được cố định trong commit [`474ab78`](https://github.com/tranduynhan02/Agent-Ops/commit/474ab78) trước khi chạy lại. [15 trial v2](./results-v2.json) cho `pass@3 = 100%`, `pass^3 = 60%`: **vẫn chưa đạt >80%**. Hai trial không đạt: một câu trả lời đúng về Node `≥20` nhưng regex không nhận cách viết đó, và một lượt registry chạm giới hạn thời gian. Không sửa rubric hoặc bỏ trial thất bại để nâng điểm.

Rubric [v3](./cases-v3.json) sửa riêng lỗi không nhận `Node ≥20` và `Node >=20`; test kiểm tra cả cách viết hợp lệ lẫn Node 19 không hợp lệ. Rubric được cố định ở commit [`cf77209`](https://github.com/tranduynhan02/Agent-Ops/commit/cf77209) trước lượt chạy mới.

[15 trial v3](./results-v3.json) đạt `pass@3 = 100%`, `pass^3 = 100%` trên năm ca, vượt ngưỡng thực hành đã chọn `>80%`. Mọi trial dừng tự nhiên; thời gian run lớn nhất 17.718 ms, số token đã báo cao nhất 770. Đã tính lại grader và metrics từ raw results để đối chiếu. Đây là cùng fixture đã dùng phát triển rubric, **không phải holdout độc lập**; không suy rộng sang CI thật. Kết quả v1/v2 được giữ nguyên.

## Reflection có giới hạn

[Reflection](./reflection.mjs) chạy deterministic grader sau mỗi lượt; khi không đạt, host gửi feedback cụ thể vào prompt lượt tiếp theo và dừng sau tối đa ba lượt tổng cộng. Không sử dụng LLM judge. Test kiểm tra cả việc truyền feedback lẫn dừng khi cả ba lượt thất bại.

[Trace thực tế](./reflection-run.json) cố ý giới hạn lượt đầu ở một model turn để kiểm tra nhánh thất bại: lượt 1 dừng `step_limit`, grader không đạt; host đưa feedback về giới hạn này và cho lượt 2 tối đa 15 model turn. Lượt 2 đọc fixture, kết thúc tự nhiên và grader đạt. Do cả feedback và giới hạn đều thay đổi, trace không chứng minh feedback riêng lẻ gây ra cải thiện. Đây là demo trên một fixture, không phải đánh giá độc lập hay tích hợp vào mọi luồng agent.

```powershell
cd A01
npm.cmd ci
cd ..
node --test A03\test\grade.test.mjs A03\test\reflection.test.mjs
node A03\reflection-run.mjs
node A03\run-benchmark.mjs <duong-dan-ket-qua-moi> v2
```

Mỗi run có giới hạn theo A01; trần token là giám sát sau model call chứ không phải hard cap. Chỉ dùng fixture giả lập, không truy cập CI thật.
