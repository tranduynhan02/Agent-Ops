# Template thực hiện bài tập AIM

Thư mục này mô tả quy trình có thể áp dụng cho các bài tiếp theo. Đây là khung
tham khảo, không thay thế yêu cầu và tiêu chí cụ thể trên trang của từng bài.

## Quy trình

1. **Đọc yêu cầu:** mở checkpoint, đọc bài mẫu, nội dung cần nộp, checklist,
   tài liệu liên quan và điều kiện qua module. Ghi rõ các ngưỡng được trang
   quy định; không tự nhận định một ngưỡng chưa được cung cấp.
2. **Làm rõ:** hỏi người dùng khi thiếu thông tin hoặc cần quyết định có ảnh
   hưởng đến cách làm. Phân biệt nội dung giả lập với dữ liệu thực.
3. **Lập kế hoạch:** điền [mẫu bài làm](bai-lam.md), liên kết từng yêu cầu với
   bằng chứng và phương pháp kiểm tra. Không dùng bằng chứng của bước khác để
   khẳng định một thử nghiệm chưa được chạy.
4. **Thực hiện và kiểm chứng:** lưu input, phiên bản cấu hình, output gốc và
   kết quả kiểm tra theo yêu cầu. Nếu so sánh prompt, cố định tập holdout và
   ghi rõ model, cách chạy, số lượng, công thức đo và hạn chế. Nếu kiểm tra
   an toàn, dùng dữ liệu giả lập và phân biệt kiểm soát bằng code với chỉ
   dẫn trong prompt.
5. **Đóng gói:** tạo thư mục riêng cho bài, ghi cách tái lập và kết quả thực
   tế; không đưa secrets hoặc dữ liệu riêng tư lên repository công khai. Nếu
   chưa chạy được một kiểm tra, nêu rõ chưa chạy thay vì tạo kết quả mẫu giả.
6. **Công bố riêng:** kiểm tra thay đổi, commit và push riêng từng bài, xác
   nhận link GitHub và quyền xem phù hợp. Không ghi đè thay đổi không liên quan.
7. **Nộp:** điền link và mô tả trung thực; chỉ đánh dấu mục tự kiểm đã có
   bằng chứng. Kiểm tra trạng thái nộp sau khi tải lại trang và báo rõ trạng
   thái chờ duyệt hay đã được duyệt.

P01 là ví dụ về cấu trúc prompt và bằng chứng; năm output P01 được ghi rõ là
mẫu do trợ lý soạn, không phải năm lần chạy model độc lập. Với bài yêu cầu
chạy thử, cần thu thập kết quả chạy thực tế thay vì lặp lại giới hạn đó.
