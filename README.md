# AI Poultry Care

Web app theo dõi tình trạng sức khỏe đàn gà và tư vấn giải pháp chăn nuôi hợp lý bằng AI (mô hình chấm điểm rủi ro + khuyến nghị tối ưu).

## Chức năng chính

- Nhập dữ liệu sức khỏe đàn gà: tỷ lệ bỏ ăn, tỷ lệ chết, nhiệt độ, độ ẩm, tuổi đàn.
- Chọn các triệu chứng quan sát thực tế.
- AI phân tích mức rủi ro bệnh theo thang 0-100.
- Gợi ý danh sách giải pháp xử lý và nêu **giải pháp tối ưu ưu tiên cao nhất**.
- Lưu lịch sử đánh giá gần đây (localStorage) để theo dõi xu hướng.

## Chạy ứng dụng

```bash
python3 -m http.server 4173
```

Mở trình duyệt tại: `http://localhost:4173`
