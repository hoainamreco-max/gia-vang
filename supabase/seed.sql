-- ╔══════════════════════════════════════════════════════════════╗
-- ║  Dữ liệu mẫu — chạy SAU schema.sql (Supabase → SQL Editor)      ║
-- ║  Dùng để app có số hiển thị ngay; cron sẽ cập nhật giá thật.    ║
-- ╚══════════════════════════════════════════════════════════════╝

-- Lịch sử theo tháng (12 tháng) + hôm nay. source='seed'
insert into public.prices (date, world_usd, usd_vnd, mieng_buy, mieng_sell, nhan_buy, nhan_sell, source) values
  ('2025-11-01', 3150.00, 25250, 95.0, 97.5,  93.8, 95.6,  'seed'),
  ('2025-12-01', 3240.00, 25300, 98.0, 100.5, 96.6, 98.4,  'seed'),
  ('2026-01-01', 3310.00, 25350, 100.5,103.0, 99.0, 100.9, 'seed'),
  ('2026-02-01', 3400.00, 25400, 103.5,106.0, 101.9,103.9, 'seed'),
  ('2026-03-01', 3480.00, 25450, 106.0,108.5, 104.3,106.4, 'seed'),
  ('2026-04-01', 3560.00, 25500, 108.5,111.0, 106.7,108.9, 'seed'),
  ('2026-05-01', 3620.00, 25520, 110.5,113.0, 108.7,110.8, 'seed'),
  ('2026-06-01', 3680.00, 25550, 112.5,115.0, 110.6,112.8, 'seed'),
  ('2026-07-01', 3730.00, 25580, 114.0,116.5, 112.1,114.2, 'seed'),
  ('2026-08-01', 3780.00, 25600, 115.5,118.0, 113.5,115.7, 'seed'),
  ('2026-09-01', 3830.00, 25630, 116.8,120.0, 115.4,117.6, 'seed'),
  ('2026-10-01', 3880.00, 25660, 118.0,122.0, 117.3,119.5, 'seed'),
  ('2026-11-13', 3913.97, 25690, 119.1,123.4, 118.1,119.9, 'seed')
on conflict (date) do nothing;

-- Phân tích mẫu
insert into public.analysis (trend, week_outlook, month_outlook, drivers, technical, summary) values (
  'up',
  'Tuần tới: xu hướng nghiêng tăng nhẹ. Vàng được hỗ trợ khi thị trường kỳ vọng Fed hạ lãi suất và dòng tiền trú ẩn vẫn mạnh. Cần theo dõi số liệu lạm phát Mỹ (CPI) và phát biểu của các quan chức Fed — nếu "diều hâu" hơn dự kiến, giá có thể điều chỉnh ngắn.',
  'Tháng tới: khung trung hạn vẫn tích cực. Rủi ro địa chính trị, nhu cầu mua vàng của các ngân hàng trung ương và khả năng Fed nới lỏng là lực đỡ chính. Trong nước, chênh lệch SJC với thế giới và biến động USD/VND sẽ quyết định biên độ.',
  'Fed: thị trường định giá khả năng hạ lãi suất → hỗ trợ vàng. EU/ECB: tăng trưởng yếu, chính sách thận trọng. Địa chính trị: căng thẳng kéo dài làm tăng nhu cầu trú ẩn. USD: USD yếu đi thường đẩy vàng lên.',
  'RSI quanh vùng trung tính–cao; giá nằm trên MA50 và MA200 → xu hướng tăng còn hiệu lực. Hỗ trợ gần là vùng đáy tháng trước, kháng cự là đỉnh gần nhất.',
  'Tổng thể thiên về TĂNG trong ngắn và trung hạn, nhưng dễ rung lắc quanh tin Fed/CPI. Nhà đầu tư nên phân bổ dần, tránh mua đuổi khi giá tăng nóng.'
);
