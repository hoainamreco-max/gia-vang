// ─── Hằng số & quy đổi vàng ──────────────────────────────────
// 1 lượng = 37,5g ; 1 oz troy = 31,1035g  →  1 lượng = 1,20565 oz
export const OZ_PER_LUONG = 37.5 / 31.1035; // ≈ 1.20565
export const CHI_PER_LUONG = 10;

export type AssetType = "mieng" | "nhan" | "world";
export type Unit = "luong" | "chi" | "oz";

export interface PriceRow {
  date: string; // YYYY-MM-DD
  world_usd: number; // XAU/USD mỗi oz
  usd_vnd: number; // VND mỗi USD
  mieng_buy: number; // triệu đồng / lượng (giá mua vào của tiệm)
  mieng_sell: number; // triệu đồng / lượng (giá bán ra của tiệm)
  nhan_buy: number; // triệu đồng / lượng
  nhan_sell: number; // triệu đồng / lượng
  source?: string;
}

export interface Holding {
  id: string;
  user_id?: string;
  label: string;
  asset_type: AssetType;
  unit: Unit;
  quantity: number;
  buy_price: number; // triệu đồng mỗi đơn vị (unit) tại lúc mua
  buy_date: string | null;
  note: string | null;
  created_at?: string;
}

// Giá vàng thế giới quy đổi ra triệu đồng / lượng
export function worldTrPerLuong(worldUsd: number, usdVnd: number): number {
  return (worldUsd * usdVnd * OZ_PER_LUONG) / 1e6;
}
// Giá vàng thế giới quy đổi ra triệu đồng / oz
export function worldTrPerOz(worldUsd: number, usdVnd: number): number {
  return (worldUsd * usdVnd) / 1e6;
}

// Số lượng của 1 đơn vị quy ra lượng
export function unitInLuong(unit: Unit): number {
  if (unit === "luong") return 1;
  if (unit === "chi") return 0.1;
  return 1 / OZ_PER_LUONG; // oz
}

// Giá trị hiện tại (triệu đồng) của 1 lượng theo loại tài sản.
// Dùng giá "mua vào" (buy) của tiệm = số tiền thực nhận khi bán lại.
export function currentTrPerLuong(type: AssetType, p: PriceRow): number {
  if (type === "mieng") return p.mieng_buy;
  if (type === "nhan") return p.nhan_buy;
  return worldTrPerLuong(p.world_usd, p.usd_vnd);
}

// Giá hiện tại (triệu đồng) cho 1 đơn vị (unit) của loại tài sản
export function currentPricePerUnit(type: AssetType, unit: Unit, p: PriceRow): number {
  return unitInLuong(unit) * currentTrPerLuong(type, p);
}

export interface HoldingValuation {
  cost: number; // triệu đồng tổng vốn
  value: number; // triệu đồng giá trị hiện tại
  pl: number; // lãi/lỗ (triệu đồng)
  plPct: number; // %
  unitNow: number; // giá hiện tại mỗi đơn vị (triệu)
}

export function valuateHolding(h: Holding, p: PriceRow | null): HoldingValuation {
  const cost = h.quantity * h.buy_price;
  if (!p) return { cost, value: cost, pl: 0, plPct: 0, unitNow: h.buy_price };
  const unitNow = currentPricePerUnit(h.asset_type, h.unit, p);
  const value = h.quantity * unitNow;
  const pl = value - cost;
  const plPct = cost > 0 ? (pl / cost) * 100 : 0;
  return { cost, value, pl, plPct, unitNow };
}

// ─── Nhẫn 9999 suy ra từ giá bán SJC (công thức tham chiếu giavang.com.vn) ───
// nhan_sell ≈ sjc_sell − 3,5 triệu ; nhan_buy ≈ nhan_sell × 0,985
export function estimateNhanFromSjc(sjcSellTr: number): { buy: number; sell: number } {
  const sell = Math.round((sjcSellTr - 3.5) * 10) / 10;
  const buy = Math.round(sell * 0.985 * 10) / 10;
  return { buy, sell };
}

// ─── Định dạng ──────────────────────────────────────────────
const vi = "vi-VN";
export function fmtTr(n: number, digits = 2): string {
  return n.toLocaleString(vi, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
export function fmtVnd(n: number): string {
  return Math.round(n).toLocaleString(vi);
}
export function fmtUsd(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
export function fmtPct(n: number): string {
  return (n >= 0 ? "+" : "") + n.toLocaleString(vi, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "%";
}
export function fmtSignedTr(n: number, digits = 2): string {
  return (n >= 0 ? "+" : "−") + fmtTr(Math.abs(n), digits);
}

export const UNIT_LABEL: Record<Unit, string> = {
  luong: "lượng",
  chi: "chỉ",
  oz: "oz",
};
export const TYPE_LABEL: Record<AssetType, string> = {
  mieng: "Vàng miếng SJC",
  nhan: "Vàng nhẫn 9999",
  world: "Vàng thế giới",
};
