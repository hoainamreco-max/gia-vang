import { fmtTr, fmtUsd, type PriceRow } from "@/lib/gold";

export default function Hero({ latest }: { latest: PriceRow | null }) {
  const dateStr = latest
    ? new Date(latest.date).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "—";
  const spread = latest ? latest.mieng_sell - latest.mieng_buy : 0;

  return (
    <section className="hero">
      <div className="container hero-inner">
        <span className="hero-badge">
          <span className="dot" /> Cập nhật liên tục · {dateStr}
        </span>
        <h1 className="hero-title">
          Giá Vàng <span className="accent">Hôm Nay</span>
        </h1>
        <p className="hero-sub">
          Giá vàng miếng SJC, vàng nhẫn 9999 và vàng thế giới — cập nhật hằng
          ngày, kèm biểu đồ xu hướng, phân tích và quản lý tài sản riêng của bạn.
        </p>

        <div className="hero-stats">
          <div className="hstat">
            <div className="hstat-label">SJC mua vào</div>
            <div className="hstat-val mono">
              {latest ? fmtTr(latest.mieng_buy) : "—"}
            </div>
            <div className="hstat-sub">triệu đồng / lượng</div>
          </div>
          <div className="hstat">
            <div className="hstat-label">SJC bán ra</div>
            <div className="hstat-val mono" style={{ color: "var(--gold2)" }}>
              {latest ? fmtTr(latest.mieng_sell) : "—"}
            </div>
            <div className="hstat-sub">triệu đồng / lượng</div>
          </div>
          <div className="hstat">
            <div className="hstat-label">Chênh lệch mua–bán</div>
            <div className="hstat-val mono">{latest ? fmtTr(spread) : "—"}</div>
            <div className="hstat-sub">triệu đồng / lượng</div>
          </div>
          <div className="hstat">
            <div className="hstat-label">XAU/USD thế giới</div>
            <div className="hstat-val mono">
              ${latest ? fmtUsd(latest.world_usd) : "—"}
            </div>
            <div className="hstat-sub">USD / oz</div>
          </div>
        </div>
      </div>
    </section>
  );
}
