-- ╔══════════════════════════════════════════════════════════════╗
-- ║  Dữ liệu mẫu — chạy SAU schema.sql (Supabase → SQL Editor)      ║
-- ║  Dùng để app có số hiển thị ngay; cron sẽ cập nhật giá thật.    ║
-- ╚══════════════════════════════════════════════════════════════╝

-- ⚠️ KHÔNG seed giá nữa. Trước đây file này chèn 13 dòng giá BỊA (source='seed')
-- để biểu đồ có đường cong minh hoạ — số đó SAI, đã xoá khỏi database (29/11/2026).
-- Lịch sử thật đã được nạp: 12/2025–10/2026 (source='history', giá SJC từ giavang.tv,
-- thế giới/tỷ giá từ XE) + các ngày từ 13/11/2026 (source='sjc', cron ghi mỗi ngày).
-- Nếu cần dựng lại từ đầu: để trống bảng prices, cron + tầng data sẽ tự điền giá thật;
-- muốn có lại lịch sử cũ thì tra nguồn thật rồi chèn, đừng seed số bịa.

-- Phân tích mẫu
insert into public.analysis (trend, week_outlook, month_outlook, drivers, technical, summary) values (
  'up',
  'Tuần tới: xu hướng nghiêng tăng nhẹ. Vàng được hỗ trợ khi thị trường kỳ vọng Fed hạ lãi suất và dòng tiền trú ẩn vẫn mạnh. Cần theo dõi số liệu lạm phát Mỹ (CPI) và phát biểu của các quan chức Fed — nếu "diều hâu" hơn dự kiến, giá có thể điều chỉnh ngắn.',
  'Tháng tới: khung trung hạn vẫn tích cực. Rủi ro địa chính trị, nhu cầu mua vàng của các ngân hàng trung ương và khả năng Fed nới lỏng là lực đỡ chính. Trong nước, chênh lệch SJC với thế giới và biến động USD/VND sẽ quyết định biên độ.',
  'Fed: thị trường định giá khả năng hạ lãi suất → hỗ trợ vàng. EU/ECB: tăng trưởng yếu, chính sách thận trọng. Địa chính trị: căng thẳng kéo dài làm tăng nhu cầu trú ẩn. USD: USD yếu đi thường đẩy vàng lên.',
  'RSI quanh vùng trung tính–cao; giá nằm trên MA50 và MA200 → xu hướng tăng còn hiệu lực. Hỗ trợ gần là vùng đáy tháng trước, kháng cự là đỉnh gần nhất.',
  'Tổng thể thiên về TĂNG trong ngắn và trung hạn, nhưng dễ rung lắc quanh tin Fed/CPI. Nhà đầu tư nên phân bổ dần, tránh mua đuổi khi giá tăng nóng.'
);
