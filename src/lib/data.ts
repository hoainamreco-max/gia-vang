import { createClient, hasSupabaseEnv } from "@/lib/supabase/server";
import type { PriceRow } from "@/lib/gold";

export interface Analysis {
  trend: string | null;
  week_outlook: string | null;
  month_outlook: string | null;
  drivers: string | null;
  technical: string | null;
  summary: string | null;
  updated_at: string;
}

// ─── Nguồn giá trực tiếp (làm mới mỗi 6 giờ) ─────────────────
// Giá SJC khớp 100% trang sjc.com.vn/gia-vang-online (qua bản sao công khai
// vnappmob vì trang SJC gốc chặn fetch server). Giá thế giới + tỷ giá USD/VND.
const SJC_KEY_URL = "https://vapi.vnappmob.com/api/request_api_key?scope=gold";
const SJC_URL = "https://vapi.vnappmob.com/api/v2/gold/sjc";
const XAU_URL = "https://api.gold-api.com/price/XAU";
const FX_URL = "https://open.er-api.com/v6/latest/USD";
const SIX_HOURS = 21600; // giây

function todayVN(): string {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

interface LiveSjc {
  mieng_buy: number;
  mieng_sell: number;
  nhan_buy: number;
  nhan_sell: number;
}

async function fetchLiveSjc(): Promise<LiveSjc | null> {
  try {
    const keyRes = await fetch(SJC_KEY_URL, {
      next: { revalidate: SIX_HOURS },
    });
    const key = (await keyRes.json())?.results;
    if (!key) return null;
    const res = await fetch(SJC_URL, {
      headers: { Authorization: `Bearer ${key}` },
      next: { revalidate: SIX_HOURS },
    });
    const d = (await res.json())?.results?.[0];
    if (!d) return null;
    const mieng_buy = +(Number(d.buy_1l) / 1e6).toFixed(2);
    const mieng_sell = +(Number(d.sell_1l) / 1e6).toFixed(2);
    const nhan_buy = +(Number(d.buy_nhan1c) / 1e6).toFixed(2);
    const nhan_sell = +(Number(d.sell_nhan1c) / 1e6).toFixed(2);
    if (mieng_sell > 1 && mieng_buy > 1 && nhan_sell > 1 && nhan_buy > 1) {
      return { mieng_buy, mieng_sell, nhan_buy, nhan_sell };
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchLiveWorld(): Promise<{
  world_usd: number;
  usd_vnd: number;
} | null> {
  try {
    const [xau, fx] = await Promise.all([
      fetch(XAU_URL, { next: { revalidate: SIX_HOURS } }).then((r) => r.json()),
      fetch(FX_URL, { next: { revalidate: SIX_HOURS } }).then((r) => r.json()),
    ]);
    const world_usd = Number(xau?.price) || 0;
    const usd_vnd = Number(fx?.rates?.VND) || 0;
    if (world_usd > 100 && usd_vnd > 1000) return { world_usd, usd_vnd };
    return null;
  } catch {
    return null;
  }
}

export async function getPrices(): Promise<PriceRow[]> {
  if (!hasSupabaseEnv()) return [];

  let rows: PriceRow[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("prices")
      .select("*")
      .order("date", { ascending: true });
    rows = (data ?? []) as PriceRow[];
  } catch {
    rows = [];
  }

  // Phủ giá trực tiếp (≤ 6 giờ) lên dòng "hôm nay" để trang luôn hiển thị số
  // mới nhất, kể cả khi cron hằng ngày chưa chạy.
  const [sjc, world] = await Promise.all([fetchLiveSjc(), fetchLiveWorld()]);
  if (!sjc && !world) return rows;

  const date = todayVN();
  const idx = rows.findIndex((r) => r.date === date);
  const last = rows[rows.length - 1];
  const base: PriceRow =
    idx >= 0
      ? rows[idx]
      : last ?? {
          date,
          world_usd: 0,
          usd_vnd: 0,
          mieng_buy: 0,
          mieng_sell: 0,
          nhan_buy: 0,
          nhan_sell: 0,
          source: "sjc",
        };

  // Nếu chủ trang đã nhập tay giá hôm nay thì tôn trọng, không ghi đè.
  const isManualToday =
    idx >= 0 && (rows[idx].source ?? "").startsWith("manual");

  const merged: PriceRow = {
    ...base,
    date,
    world_usd: world?.world_usd ?? base.world_usd,
    usd_vnd: world?.usd_vnd ?? base.usd_vnd,
    mieng_buy: !isManualToday && sjc ? sjc.mieng_buy : base.mieng_buy,
    mieng_sell: !isManualToday && sjc ? sjc.mieng_sell : base.mieng_sell,
    nhan_buy: !isManualToday && sjc ? sjc.nhan_buy : base.nhan_buy,
    nhan_sell: !isManualToday && sjc ? sjc.nhan_sell : base.nhan_sell,
    source: isManualToday ? base.source : "sjc",
  };

  if (idx >= 0) rows[idx] = merged;
  else rows = [...rows, merged];
  return rows;
}

export async function getAnalysis(): Promise<Analysis | null> {
  if (!hasSupabaseEnv()) return null;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("analysis")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return (data as Analysis) ?? null;
  } catch {
    return null;
  }
}
