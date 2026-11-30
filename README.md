# Vàng & Tài sản

App theo dõi **giá vàng SJC / nhẫn / thế giới** và **quản lý tài sản vàng riêng tư theo tài khoản email**.

- Next.js 16 (App Router) + Supabase (Auth + Postgres + RLS)
- Đăng ký / đăng nhập bằng **email + mật khẩu** thật
- Mỗi người **chỉ thấy tài sản của chính mình** (khoá ở tầng database bằng RLS)
- Giá vàng thế giới (XAU/USD) + tỷ giá USD/VND **cập nhật tự động** mỗi ngày (cron)
- Giá SJC/nhẫn: chủ trang **nhập tay** tại `/admin` (và hệ thống ước lượng theo thế giới giữa các lần nhập)
- Biểu đồ xu hướng theo tháng, phân tích kỹ thuật

---

## 1. Tạo dự án Supabase (miễn phí)

1. Vào https://supabase.com → **New project**. Đặt tên, chọn region gần (Singapore).
2. Vào **Project Settings → API**, copy 3 giá trị:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` _(bí mật, chỉ dùng ở server)_
3. Vào **SQL Editor → New query**:
   - Dán toàn bộ `supabase/schema.sql` → **Run**
   - Dán toàn bộ `supabase/seed.sql` → **Run** (dữ liệu mẫu để hiển thị ngay)
4. (Tuỳ chọn) **Authentication → Providers → Email**:
   - Để dùng cho gia đình cho nhanh: **tắt "Confirm email"** (đăng ký xong vào luôn).
   - Muốn chắc chắn hơn: giữ bật (người dùng phải bấm link trong email để kích hoạt).

## 2. Chạy ở máy

```bash
cp .env.example .env.local   # rồi điền các key ở trên vào .env.local
npm install
npm run dev
```

Mở http://localhost:3000

- Đặt `ADMIN_EMAIL` = email bạn dùng để được quyền nhập giá tay tại `/admin`.

## 3. Deploy lên Vercel (miễn phí)

1. Đưa code lên GitHub (hoặc dùng `npx vercel` để deploy trực tiếp từ máy).
2. Vào https://vercel.com → **Add New → Project** → chọn repo.
3. **Environment Variables**: thêm đúng các biến trong `.env.example`
   (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `ADMIN_EMAIL`,
   `NEXT_PUBLIC_SITE_URL` = URL Vercel sau khi có).
4. **Deploy**. Cron trong `vercel.json` sẽ tự chạy **10:00 UTC = 17:00 giờ VN** mỗi ngày.
5. Quay lại Supabase → **Authentication → URL Configuration**: thêm URL Vercel vào
   `Site URL` và `Redirect URLs` (để link xác thực email trỏ đúng).

## Cập nhật giá tay

Đăng nhập bằng `ADMIN_EMAIL` → vào `/admin` → nhập giá SJC/nhẫn hôm nay → **Lưu**.
Giá thế giới & tỷ giá tự lấy. Giữa các lần nhập tay, cron ước lượng giá trong nước
theo biến động thế giới.

## Chạy cron thủ công (test)

```
GET /api/cron/update-prices?secret=<CRON_SECRET>
```

## Giấy phép

Phát hành theo giấy phép [MIT](LICENSE): được dùng, sửa, chia sẻ, kể cả cho mục đích thương mại, miễn giữ lại thông báo bản quyền.

Giá vàng trong app chỉ để tham khảo, không phải lời khuyên đầu tư.

## Tác giả

Trần Hoài Nam ([@hoainamreco-max](https://github.com/hoainamreco-max)). Góp ý, báo lỗi: mở Issue trên repo.
