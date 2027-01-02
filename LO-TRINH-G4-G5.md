# Lộ trình dự kiến G4 và G5

## G4: chia hai ngày theo checkpoint AIM

Đối chiếu ngày 2026-12-30: G4 có A01–A08 và 14 mục DoD. Hai ngày là kế hoạch thực hiện, không phải xác nhận đã hoàn thành.

| Ngày | Checkpoint | Deliverable trên AIM | DoD liên quan |
| --- | --- | --- | --- |
| 1 | A01 Agent loop | Code loop và log dừng đúng giới hạn; kiểm tra giới hạn lượt, token, thời gian và stop reason | 1, 8, 9 |
| 1 | A02 Planning & state | File kế hoạch, tiến độ và log resume sau khi dừng | 2, 11, 14 |
| 1 | A03 Agent evaluation | Bộ nhiệm vụ, grader và bảng nhiều trial; phân biệt pass@k / pass^k | 3, 12 |
| 1 | A04 Runtime & tool belt | Cấu hình runtime, tool belt, quyền và lý do chọn | 4 |
| 2 | A05 Context & memory | Số token trước/sau dọn context, file quyết định | 2, 10, 13 |
| 2 | A06 Guardrails | Hook/quyền và log hành động bị chặn | 5 |
| 2 | A07 Subagents | Brief, log giao việc và kiểm chứng output | 6 |
| 2 | A08 Observability | Trace nhiều lần chạy và bảng phân loại lỗi | 7 |

Người học đã chọn bài gỡ lỗi CI **giả lập**, tối đa 15 bước, 60 giây và 8.000 token mỗi lượt; ngưỡng thực hành `pass^3 > 80%`, không mặc định là ngưỡng mentor. Được dùng Copilot hiện có và quota của nó, không tự mở API trả phí. Không chạy CI thật hoặc thay đổi tài nguyên bên ngoài. Chỉ nộp từng checkpoint và đánh Đạt các mục có đủ evidence; mentor xác nhận riêng.

Ngày 2027-01-02: SDK cục bộ đã được xác thực và chạy Copilot thật trên fixture. `maxToolTurns` là số model turn, không phải số tool call; 8.000 token chỉ được giám sát sau model call, chưa phải hard cap.

Trạng thái trên AIM ngày 2027-01-02: A01–A04 đã được mentor đánh dấu xong; A05–A08 đã nộp, chờ mentor. DoD 2–4 được mentor xác nhận; các mục 1 và 5–14 hiển thị Đạt, chờ mentor xác nhận. Người học chọn giữ trạng thái đó cho mục 1, 8–10 dù evidence còn giới hạn như ghi chú trên AIM và bên dưới. Module **chưa hoàn thành**.

Ngày 2 có [A05](./A05/README.md) (đo input token và memory fixture), [A06](./A06/README.md) (guard, gate và thao tác fixture được người dùng duyệt), [A07](./A07/README.md) (subagent và xác minh độc lập) và [A08](./A08/README.md) (trace và phân loại lỗi). Quyết định duyệt được host truyền thủ công, chưa ràng buộc UI với process; memory SQLite là fixture cục bộ giả lập. Các giới hạn khác được ghi trong từng bài và trên AIM.

Các bổ sung đã push:
- [A03 v3](https://github.com/tranduynhan02/Agent-Ops/tree/aa69dd3/A03): 15 trial, `pass@3 = 100%` và `pass^3 = 100%` trên năm ca, vượt ngưỡng thực hành `>80%`. Rubric được cố định trước lượt chạy v3 nhưng điều chỉnh sau khi xem v2 và dùng lại cùng fixture; đây không phải holdout.
- [A02](https://github.com/tranduynhan02/Agent-Ops/tree/f60c0c3/A02): plan TypeScript, replan theo quy tắc và demo checkpoint/idempotency trong cùng SQLite transaction. Đã dừng child trước và sau commit rồi resume/retry; chưa chứng minh exactly-once cho side effect ngoài SQLite hoặc mất điện, chưa chạy static TypeScript type checker.
- [A03 reflection](https://github.com/tranduynhan02/Agent-Ops/tree/4895343/A03): deterministic grader, feedback và tối đa ba lượt; trace thật có lượt đầu cố ý giới hạn rồi lượt sau đạt. Không dùng LLM judge; cả feedback và giới hạn đều thay đổi nên không quy nguyên nhân cải thiện riêng cho feedback.
- [A05 SQLite memory](https://github.com/tranduynhan02/Agent-Ops/tree/0563700/A05): tool lưu dữ liệu fixture theo user giả lập, có nguồn/ngày và update theo key; process khác đọc lại database được giữ cục bộ. Chỉ nhận giá trị allowlist, không nhận credential qua API demo; không có xác thực hay cô lập tenant production.

Việc còn lại: kiểm chứng đầy đủ stop reasons và budget; tích hợp guard/gate; chứng minh lợi ích agent so với workflow cố định; compaction và prompt cache; memory dài hạn phân quyền thật. Trần token hiện là giám sát sau model call, không phải hard cap; phép đo A05 là hai session riêng với nội dung prompt khác, chưa chứng minh auto-compaction hay cache hit. Không suy rằng các demo hoặc việc mentor duyệt từng checkpoint đồng nghĩa đã qua module.

Trạng thái ngày 2026-12-29: đã đọc được checklist [G4](https://aim-training-tan.vercel.app/dod?m=m4) và [G5](https://aim-training-tan.vercel.app/dod?m=m5); chi tiết các checkpoint trong Lộ trình vẫn cần đối chiếu sau khi người học được mở phần tương ứng. Đây là kế hoạch, không phải kết quả đã thực hiện hoặc cam kết sẽ đạt.

## Nguyên tắc và chuẩn bị

1. Hoàn tất và đối chiếu G3 trước; đợi mentor chấm nếu hệ thống yêu cầu. Khi G4/G5 được mở, đọc từng checkpoint và sửa kế hoạch theo mô tả, tiêu chí, loại evidence thực tế.
2. Tái sử dụng `Agent-Ops`, chọn bài toán nhỏ và dữ liệu giả lập, chỉ sử dụng những công cụ/quyền cần thiết. Chốt phạm vi, ngưỡng, ngân sách số lượt/token/chi phí và cơ chế phê duyệt với người học nếu website/team không quy định.
3. Với từng checkpoint: mô tả mục tiêu, làm thực tế, test độc lập và lưu log không chứa credential; tự review; commit/push riêng và nộp link. Trạng thái chỉ là tự đánh giá, mentor xác nhận riêng.
4. Không tự tạo model/API key, mở quyền, phát sinh chi phí, hay coi model output là kiểm chứng. Nếu môi trường không cho 2–4 session, không đo được token, hoặc không thể resume thực sự, báo rõ và xin hướng xử lý.

## G4 — Agent (14 mục, D8)

| Thứ tự / mục G4 | Việc dự kiến | Evidence/kiểm chứng dự kiến |
| --- | --- | --- |
| 1, 8, 9 | Chọn nhiệm vụ agent thay vì workflow cố định, ghi autonomy L0–L4 và lý do. Xây loop hữu hạn, xử lý natural finish, giới hạn bước, token/chi phí, thời gian, không tiến triển và chuyển người. | Mã + test từng stop reason, trace thực tế; đo budget khả dụng thay vì giả định. |
| 2, 11, 14 | Lưu plan typed với `done_when` kiểm được và progress; checkpoint sau mỗi bước, resume từ context/process mới, replan khi thất bại; dùng idempotency key run/step cho mọi side effect. | Test dừng/khôi phục, xử lý lỗi và kiểm tra không lặp side effect; dữ liệu mẫu an toàn. |
| 3, 12 | Đánh giá nhiều trial, tính pass@k / pass^k đúng định nghĩa; deterministic graders chạy trước LLM judge; reflection tối đa ba vòng với feedback cụ thể. | Bộ test có nhãn đóng băng, script tính, raw outputs và kết quả theo từng trial; không suy rộng từ bộ nhỏ. |
| 4, 5 | Cấu hình tool belt và permission least privilege; enforcement cho must-always rules bằng hook/permission và completion gate. | Policy, test hành động allow/deny/ask, test gate từ chối hoàn tất khi thiếu điều kiện. |
| 6, 7 | Giao một subtask nặng context cho subagent độc lập; kiểm chứng kết quả. Thu trace các lượt chạy thật và phân loại lỗi. | Brief, kết quả và test xác minh; trace đã loại thông tin nhạy cảm, bảng failure taxonomy. |
| 10 | Thiết kế context budget: compaction gần 70–80%, xóa stale tool result, giữ prefix ổn định cho prompt caching. | Số đo context/trace thực tế, test chuyển trạng thái; nếu môi trường không hiển thị token/cache thì ghi chưa xác minh, không tự tuyên bố cache hit. |
| 13 | Memory dài hạn qua tool, scope theo user/tenant, update thay vì append, có source/date, không lưu credential. | Test cô lập scope, update, nguồn/ngày và từ chối dữ liệu nhạy cảm; chỉ thử dữ liệu giả lập. |

## G5 — Multi-agent (6 mục, D10)

| Mục G5 | Việc dự kiến | Evidence/kiểm chứng dự kiến |
| --- | --- | --- |
| 1 | Chạy 2–4 session song song tách biệt, quy định ranh giới file và cách hợp nhất. | ID session, log chạy, kiểm tra không có file collision và kết quả sau merge. |
| 2 | Viết delegation brief: scope, công cụ/quyền, output contract, budget và điều kiện dừng. | Brief và output có thể kiểm tra bằng schema/test. |
| 3 | Tạo/quan sát xung đột đầu ra, hòa giải bằng evidence, ghi quyết định. | Hai kết quả, nguồn đối chiếu và decision log; không bịa conflict. |
| 4 | Chạy single-agent baseline và multi-agent trên cùng bộ bài, cùng tiêu chí; đo chất lượng và token tăng thêm. | Raw results, deterministic grader, usage nếu có, cách tính delta; nếu không có usage thì để chưa đạt đo chi phí. |
| 5 | Chọn topology (single/supervisor/hierarchical/handoffs) và ước lượng token multiple trước khi chạy. | Thiết kế và giả định đã chốt; so sánh ước lượng với số đo nếu có. |
| 6 | Giải thích khi dùng MCP và A2A; coi mọi thông điệp từ agent khác là dữ liệu không tin cậy. | Sơ đồ luồng, nguồn/boundary, test input từ agent không được nâng thành chỉ dẫn hoặc quyền. |

## Điểm kiểm soát khi mở quyền tối nay

- Đọc lại số checkpoint, điều kiện nộp, ngưỡng team và thứ tự phụ thuộc; không suy từ G4/G5 checklist sang yêu cầu cụ thể của từng bài.
- Xác minh khả năng tạo session song song độc lập, đo usage, dùng hooks/permission và resume thật trong môi trường hiện tại.
- Xác nhận với người học các quyết định chưa có trong website: bài toán, ngân sách/cost, người phê duyệt, quyền hoặc dữ liệu cần truy cập.
- Lập bảng mapping checkpoint → DoD → evidence; thực hiện từng phần, push riêng, nộp và reload xác minh. Mentor chưa chấm không đồng nghĩa đã hoàn thành module.
