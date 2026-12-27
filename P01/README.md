# P01 — Instruction & context design

## Mục tiêu

Thiết kế prompt trích xuất acceptance criteria (AC) từ yêu cầu và trả về JSON
theo schema. Đây là bài mẫu được nêu trong hướng dẫn P01; các yêu cầu dưới đây
là dữ liệu giả lập, không đại diện cho dự án thực tế.

## Kế hoạch

1. Tách system prompt, chỉ dẫn, bối cảnh và dữ liệu; xác định nhiệm vụ và hợp
   đồng output, kèm lý do cho từng ràng buộc.
2. Tạo năm tình huống giả lập, bao gồm cả trường hợp không có AC rõ ràng.
3. Tạo output mẫu, kiểm tra từng output với JSON Schema và đối chiếu trích dẫn
   với dữ liệu đầu vào.
4. Công bố bằng chứng và báo cáo đúng phạm vi kiểm tra để mentor review.

## Bằng chứng

- [Prompt](prompt.md): system prompt và user turn mẫu.
- [JSON Schema](schema.json): hợp đồng cấu trúc output.
- [Năm input và output mẫu](examples.json): dữ liệu giả lập và output do trợ lý
  soạn trong phiên làm việc này.

Năm output là **mẫu được soạn**, không phải log của năm lần gọi độc lập tới
một model đã định danh. Kiểm tra schema không chứng minh độ đúng ngữ nghĩa
hay độ ổn định của prompt. Chưa có bộ holdout, baseline hoặc số liệu để kết
luận đạt ngưỡng của toàn module Prompting.

## Cách kiểm tra

Với Python và thư viện `jsonschema` đã cài:

```powershell
@'
import json
from pathlib import Path
from jsonschema import Draft202012Validator

folder = Path("P01")
schema = json.loads((folder / "schema.json").read_text(encoding="utf-8"))
cases = json.loads((folder / "examples.json").read_text(encoding="utf-8"))
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema)
assert len(cases) == 5
for case in cases:
    validator.validate(case["output"])
    for index, criterion in enumerate(case["output"]["criteria"], start=1):
        assert criterion["id"] == f"AC-{index:02d}", case["id"]
        assert criterion["source_quote"] in case["input"], case["id"]
print("5/5 output hợp lệ; ID đúng thứ tự; trích dẫn có trong input")
'@ | python -
```

Chạy lệnh từ thư mục gốc repository. Kết quả kiểm tra trong phiên làm bài:
**5/5 output hợp lệ**, ID đúng thứ tự và mọi trích dẫn xuất hiện nguyên văn
trong input. Kiểm tra này không thay thế review tính đầy đủ và đúng nghĩa của
các AC.

## Ví dụ kiểm soát trước downstream

[validated-output.js](validated-output.js) cung cấp một ví dụ tích hợp: parse
và kiểm tra schema, khoảng số ID từ 1 tới số AC, thứ tự ID và trích dẫn trước
khi gọi consumer. Các lỗi được
chuyển tới bên gọi; consumer không được gọi nếu kiểm tra thất bại. Kiểm thử
không gọi model và không chứng minh mọi hệ thống downstream đều dùng wrapper.
Kiểm tra trích dẫn và cấu trúc cũng không xác định được AC có đầy đủ hoặc có
đúng ngữ nghĩa hay không.

Sau khi cài dependencies theo hướng dẫn của P03, chạy từ gốc repository:

```powershell
node --test P01\validated-output.test.js
```

Ví dụ này dùng phiên bản AJV được khai báo tại `P03/package.json`.

## Template thử nghiệm v2

[Prompt v2](prompt-v2.txt) nêu người đọc, mục đích, quy tắc độ dài theo số AC,
cách xử lý dữ liệu thiếu và lý do ràng buộc; dữ liệu dài đứng trước hợp đồng
output và nhiệm vụ. [template.js](template.js) yêu cầu đúng biến đầu vào,
escape thực thể XML, và ghi ID, version, SHA-256 của template trước mỗi lần
gọi hàm `send` qua wrapper. Nếu ghi log thất bại, wrapper không gọi `send`.
Log không chứa nội dung yêu cầu. Chạy:

```powershell
node --test P01\template.test.js P01\validated-output.test.js P01\pipeline.test.js
```

[pipeline.js](pipeline.js) kết hợp template và kiểm tra output trước consumer.
Đây là pipeline và kiểm thử với hàm gửi giả lập, chưa tích hợp API model hay
chứng minh các lời gọi ngoài pipeline đều được log và validate. Thứ tự phần
ổn định giúp tạo prefix có thể tái sử dụng, nhưng bài chưa đo hoặc chứng minh
cache hit.

## Đo output và tỷ lệ không trích xuất

Ngày 27-12-2026, gửi prompt v2 và từng input trong `examples.json` tới năm
phiên Copilot Fusion · Standard riêng biệt, không gửi output mẫu làm đáp án.
[Kết quả và link phiên](measured-v2.json) là output thực tế; đây là năm ca
giả lập nhỏ đã biết trước, không phải holdout độc lập. Các lần gọi thực hiện
qua giao diện web, không đi qua `template.js`.
Ảnh output: [case-01](case-01-v2.png), [case-02](case-02-v2.png),
[case-03](case-03-v2.png), [case-04](case-04-v2.png), [case-05](case-05-v2.png).

Chạy `node P01\measure-v2.js` để validate schema, ID, trích dẫn trong input,
rồi so danh sách trích dẫn chính xác theo thứ tự với output mẫu:

- Accuracy theo danh sách trích dẫn: **5/5 = 100%**.
- Tỷ lệ output có `criteria` rỗng (không trích xuất): **1/5 = 20%**;
  ca rỗng là case-03, nguồn không nêu AC.

Metric thứ nhất không kiểm tra tự động ngữ nghĩa của `description`, và không
nên diễn giải là accuracy tổng quát. Metric thứ hai là tỷ lệ trả rỗng trong bộ
này, không phải tỷ lệ từ chối đúng trên mọi trường hợp. Các đáp án tham chiếu
và nội dung diễn đạt cần người review; model nền và tham số không xác định.

## Giới hạn effort sweep

[Ảnh giao diện](effort-availability.png) ngày 27-12-2026 cho thấy Copilot
Fusion chỉ cho chọn Standard; High và Max bị vô hiệu hóa theo gói hiện tại.
Vì không có ít nhất hai mức để so trên cùng bộ đánh giá, chưa thực hiện effort
sweep và chưa có căn cứ chọn reasoning depth theo route. Không dùng prompt
khác để giả lập một mức effort rồi gọi đó là thiết lập model.
