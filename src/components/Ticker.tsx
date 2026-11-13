import {
  fmtTr,
  fmtUsd,
  fmtVnd,
  worldTrPerLuong,
  type PriceRow,
} from "@/lib/gold";

export default function Ticker({ latest }: { latest: PriceRow | null }) {
  if (!latest) return null;
  const items: { label: string; value: string }[] = [
    { label: "SJC mua", value: fmtTr(latest.mieng_buy) + " tr" },
    { label: "SJC bán", value: fmtTr(latest.mieng_sell) + " tr" },
    { label: "Nhẫn mua", value: fmtTr(latest.nhan_buy) + " tr" },
    { label: "Nhẫn bán", value: fmtTr(latest.nhan_sell) + " tr" },
    { label: "XAU/USD", value: "$" + fmtUsd(latest.world_usd) },
    { label: "USD/VND", value: fmtVnd(latest.usd_vnd) },
    {
      label: "TG quy đổi",
      value: fmtTr(worldTrPerLuong(latest.world_usd, latest.usd_vnd)) + " tr",
    },
  ];
  const loop = [...items, ...items];
  return (
    <div className="ticker">
      <div className="ticker-track">
        {loop.map((it, i) => (
          <span className="ticker-item" key={i}>
            {it.label} <strong className="mono">{it.value}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}
