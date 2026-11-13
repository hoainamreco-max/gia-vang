-- ╔══════════════════════════════════════════════════════════════╗
-- ║  GIÁ VÀNG & TÀI SẢN — Lược đồ cơ sở dữ liệu (chạy 1 lần)        ║
-- ║  Dán toàn bộ file này vào Supabase → SQL Editor → Run          ║
-- ╚══════════════════════════════════════════════════════════════╝

-- ─── 1. Bảng giá vàng theo ngày ─────────────────────────────────
create table if not exists public.prices (
  date        date primary key,
  world_usd   numeric not null default 0,   -- XAU/USD mỗi oz
  usd_vnd     numeric not null default 0,   -- VND mỗi USD
  mieng_buy   numeric not null default 0,   -- triệu đồng/lượng (mua vào)
  mieng_sell  numeric not null default 0,   -- triệu đồng/lượng (bán ra)
  nhan_buy    numeric not null default 0,
  nhan_sell   numeric not null default 0,
  source      text    not null default 'manual',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ─── 2. Bảng phân tích xu hướng (giữ bản mới nhất) ─────────────
create table if not exists public.analysis (
  id           bigint generated always as identity primary key,
  trend        text,                 -- 'up' | 'down' | 'flat'
  week_outlook text,
  month_outlook text,
  drivers      text,                 -- FED / EU / địa chính trị
  technical    text,                 -- RSI / MA...
  summary      text,
  updated_at   timestamptz not null default now()
);

-- ─── 3. Bảng tài sản theo từng người dùng ──────────────────────
create table if not exists public.holdings (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  label      text not null default '',
  asset_type text not null default 'mieng' check (asset_type in ('mieng','nhan','world')),
  unit       text not null default 'luong' check (unit in ('luong','chi','oz')),
  quantity   numeric not null default 0,
  buy_price  numeric not null default 0,   -- triệu đồng mỗi đơn vị lúc mua
  buy_date   date,
  note       text,
  created_at timestamptz not null default now()
);
create index if not exists holdings_user_idx on public.holdings(user_id);

-- ─── 4. Bật RLS ────────────────────────────────────────────────
alter table public.prices   enable row level security;
alter table public.analysis enable row level security;
alter table public.holdings enable row level security;

-- Giá & phân tích: ai cũng ĐỌC được (kể cả chưa đăng nhập)
drop policy if exists "prices_read"   on public.prices;
drop policy if exists "analysis_read" on public.analysis;
create policy "prices_read"   on public.prices   for select using (true);
create policy "analysis_read" on public.analysis for select using (true);
-- Ghi giá/phân tích: chỉ service_role (cron) — service_role bỏ qua RLS nên không cần policy ghi.

-- Tài sản: mỗi người CHỈ thấy & sửa của chính mình
drop policy if exists "holdings_select" on public.holdings;
drop policy if exists "holdings_insert" on public.holdings;
drop policy if exists "holdings_update" on public.holdings;
drop policy if exists "holdings_delete" on public.holdings;
create policy "holdings_select" on public.holdings for select using (auth.uid() = user_id);
create policy "holdings_insert" on public.holdings for insert with check (auth.uid() = user_id);
create policy "holdings_update" on public.holdings for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "holdings_delete" on public.holdings for delete using (auth.uid() = user_id);
