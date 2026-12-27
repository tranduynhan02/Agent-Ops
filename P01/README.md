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
