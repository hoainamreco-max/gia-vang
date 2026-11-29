import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  estimateNhanFromSjc,
  worldTrPerLuong,
  type PriceRow,
} from "@/lib/gold";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

// ─── Nguồn dữ liệu công khai ────────────────────────────────
const XAU_URL = "https://api.gold-api.com/price/XAU"; // {price} USD/oz
const FX_URL = "https://open.er-api.com/v6/latest/USD"; // {rates:{VND}}

// Giá vàng SJC (miếng + nhẫn) — khớp 100% trang sjc.com.vn/gia-vang-online.
// Trang SJC gốc chặn fetch server (Cloudflare) nên dùng vnappmob — bản sao
// công khai, miễn phí; mỗi lần chạy tự xin 1 key (hết hạn ~15 ngày).
const SJC_KEY_URL = "https://vapi.vnappmob.com/api/request_api_key?scope=gold";
const SJC_URL = "https://vapi.vnappmob.com/api/v2/gold/sjc";

interface SjcPrices {
  miengBuy: number;
  miengSell: number;
  nhanBuy: number;
  nhanSell: number;
}

// Lấy giá SJC theo đơn vị triệu đồng/lượng. Trả null nếu nguồn lỗi.
async function fetchSjc(): Promise<SjcPrices | null> {
  try {
    const keyRes = await fetch(SJC_KEY_URL, { cache: "no-store" });
    const key = (await keyRes.json())?.results;
    if (!key) return null;
    const res = await fetch(SJC_URL, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    const d = (await res.json())?.results?.[0];
    if (!d) return null;
    const miengBuy = +(Number(d.buy_1l) / 1e6).toFixed(2);
    const miengSell = +(Number(d.sell_1l) / 1e6).toFixed(2);
    const nhanBuy = +(Number(d.buy_nhan1c) / 1e6).toFixed(2);
    const nhanSell = +(Number(d.sell_nhan1c) / 1e6).toFixed(2);
    // Hợp lệ khi giá miếng/nhẫn > 1 triệu (lọc dữ liệu rác / 0).
    if (miengSell > 1 && miengBuy > 1 && nhanSell > 1 && nhanBuy > 1) {
      return { miengBuy, miengSell, nhanBuy, nhanSell };
    }
    return null;
  } catch {
    return null;
  }
}

function todayVN(): string {
  // YYYY-MM-DD theo giờ Việt Nam
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

function rsi(values: number[], period = 14): number | null {
  if (values.length < 3) return null;
  const p = Math.min(period, values.length - 1);
  let gain = 0,
    loss = 0;
  for (let i = values.length - p; i < values.length; i++) {
    const d = values[i] - values[i - 1];
    if (d >= 0) gain += d;
    else loss -= d;
  }
  if (gain + loss === 0) return 50;
  const rs = gain / (loss || 1e-9);
  return Math.round(100 - 100 / (1 + rs));
}

export async function GET(request: NextRequest) {
  // Bảo vệ: Vercel Cron gửi "Authorization: Bearer <CRON_SECRET>".
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  const qs = request.nextUrl.searchParams.get("secret");
  if (secret && auth !== `Bearer ${secret}` && qs !== secret) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const admin = createAdminClient();

    // 1) Lấy world + tỷ giá + giá SJC (song song)
    const [xauRes, fxRes, sjc] = await Promise.all([
      fetch(XAU_URL, { cache: "no-store" }),
      fetch(FX_URL, { cache: "no-store" }),
      fetchSjc(),
    ]);
    const xau = await xauRes.json();
    const fx = await fxRes.json();
    const world_usd = Number(xau?.price) || 0;
    const usd_vnd = Number(fx?.rates?.VND) || 0;
    if (world_usd < 100 || usd_vnd < 1000) {
      return NextResponse.json(
        { error: "bad upstream data", world_usd, usd_vnd },
        { status: 502 },
      );
    }

    // 2) Lấy lịch sử để suy ra chênh lệch (premium) nội địa
    const { data: hist } = await admin
      .from("prices")
      .select("*")
      .order("date", { ascending: true });
    const rows = (hist ?? []) as PriceRow[];
    const last = rows[rows.length - 1];
    const date = todayVN();
    const todayRow = rows.find((r) => r.date === date);

    let mieng_buy: number,
      mieng_sell: number,
      nhan_buy: number,
      nhan_sell: number,
      source: string;

    if (todayRow && todayRow.source?.startsWith("manual")) {
      // Giữ nguyên giá nội địa chủ trang đã nhập tay, chỉ cập nhật world/fx.
      mieng_buy = todayRow.mieng_buy;
      mieng_sell = todayRow.mieng_sell;
      nhan_buy = todayRow.nhan_buy;
      nhan_sell = todayRow.nhan_sell;
      source = todayRow.source ?? "manual";
    } else if (sjc) {
      // Giá thật từ SJC (sjc.com.vn/gia-vang-online).
      mieng_buy = sjc.miengBuy;
      mieng_sell = sjc.miengSell;
      nhan_buy = sjc.nhanBuy;
      nhan_sell = sjc.nhanSell;
      source = "sjc";
    } else if (last) {
      // Ước lượng: giữ chênh lệch SJC−thế giới và biên mua/bán như lần gần nhất.
      const lastWorldTr = worldTrPerLuong(last.world_usd, last.usd_vnd);
      const premiumSell = last.mieng_sell - lastWorldTr;
      const spread = Math.max(last.mieng_sell - last.mieng_buy, 0.5);
      const worldTr = worldTrPerLuong(world_usd, usd_vnd);
      mieng_sell = +(worldTr + premiumSell).toFixed(2);
      mieng_buy = +(mieng_sell - spread).toFixed(2);
      const nhan = estimateNhanFromSjc(mieng_sell);
      nhan_buy = nhan.buy;
      nhan_sell = nhan.sell;
      source = "auto";
    } else {
      // Không có lịch sử: chỉ ghi world/fx, nội địa = 0 (chờ nhập tay).
      mieng_buy = mieng_sell = nhan_buy = nhan_sell = 0;
      source = "auto";
    }

    const row = {
      date,
      world_usd,
      usd_vnd,
      mieng_buy,
      mieng_sell,
      nhan_buy,
      nhan_sell,
      source,
      updated_at: new Date().toISOString(),
    };
    const { error: upErr } = await admin
      .from("prices")
      .upsert(row, { onConflict: "date" });
    if (upErr) throw upErr;

    // 3) Cập nhật phân tích kỹ thuật (giữ phần vĩ mô nếu đã có)
    const series = [...rows.map((r) => r.mieng_sell), mieng_sell].filter(
      (x) => x > 0,
    );
    const r = rsi(series);
    const avg =
      series.slice(-Math.min(6, series.length)).reduce((a, b) => a + b, 0) /
      Math.min(6, series.length);
    const trend =
      mieng_sell > avg * 1.002 ? "up" : mieng_sell < avg * 0.998 ? "down" : "flat";
    const zone =
      r === null ? "" : r > 70 ? " (vùng quá mua)" : r < 30 ? " (vùng quá bán)" : " (trung tính)";
    const technical = `RSI ≈ ${r ?? "—"}${zone}. Giá hiện ${
      mieng_sell > avg ? "trên" : "dưới"
    } trung bình gần đây (${avg.toFixed(1)} tr). Xu hướng: ${
      trend === "up" ? "tăng" : trend === "down" ? "giảm" : "đi ngang"
    }.`;

    const { data: an } = await admin
      .from("analysis")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (an) {
      await admin
        .from("analysis")
        .update({ trend, technical, updated_at: new Date().toISOString() })
        .eq("id", an.id);
    } else {
      await admin.from("analysis").insert({
        trend,
        technical,
        summary: "Phân tích tự động theo dữ liệu giá.",
      });
    }

    return NextResponse.json({ ok: true, row, rsi: r, trend });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: 500 },
    );
  }
}
