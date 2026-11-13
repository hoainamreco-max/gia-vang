import {
  fmtTr,
  fmtUsd,
  fmtVnd,
  worldTrPerLuong,
  type PriceRow,
} from "@/lib/gold";
import Converter from "@/components/Converter";

export default function PriceBoard({ latest }: { latest: PriceRow | null }) {
  if (!latest) {
    return (
      <div className="panel panel-pad">
        <p style={{ color: "var(--muted)" }}>
          Chưa có dữ liệu giá. Hãy chạy schema + seed trên Supabase, hoặc cập
          nhật giá.
        </p>
      </div>
    );
  }

  const worldTr = worldTrPerLuong(latest.world_usd, latest.usd_vnd);
  const rows = [
    {
      ico: "🏆",
      name: "Vàng miếng SJC",
      unit: "triệu / lượng",
      buy: fmtTr(latest.mieng_buy),
      sell: fmtTr(latest.mieng_sell),
    },
    {
      ico: "💍",
      name: "Vàng nhẫn 9999",
      unit: "triệu / lượng",
      buy: fmtTr(latest.nhan_buy),
      sell: fmtTr(latest.nhan_sell),
    },
    {
      ico: "🌍",
      name: "Vàng thế giới (quy đổi)",
      unit: "triệu / lượng",
      buy: "—",
      sell: fmtTr(worldTr),
    },
  ];

  return (
    <div className="grid-2">
      <div className="panel">
        <div className="panel-head">
          <h2>Bảng giá vàng</h2>
          <span className="spacer" />
          <span className="badge-src">Nguồn: {latest.source}</span>
        </div>
        <div className="table-scroll">
          <table className="ptable">
            <thead>
              <tr>
                <th>Loại vàng</th>
                <th>Mua vào</th>
                <th>Bán ra</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name}>
                  <td>
                    <div className="name">
                      <span className="ico">{r.ico}</span>
                      <span>
                        {r.name}
                        <br />
                        <span className="unit">{r.unit}</span>
                      </span>
                    </div>
                  </td>
                  <td className="mono price-num">{r.buy}</td>
                  <td className="mono price-num price-sell">{r.sell}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="panel panel-pad">
          <div className="panel-head" style={{ padding: 0, border: 0, marginBottom: 6 }}>
            <h2>🌍 Vàng thế giới</h2>
          </div>
          <div className="kv">
            <span className="k">XAU/USD</span>
            <span className="v mono">${fmtUsd(latest.world_usd)} / oz</span>
          </div>
          <div className="kv">
            <span className="k">USD/VND</span>
            <span className="v mono">{fmtVnd(latest.usd_vnd)}</span>
          </div>
          <div className="kv">
            <span className="k">Quy đổi / lượng</span>
            <span className="v mono">{fmtTr(worldTr)} tr</span>
          </div>
          <div className="kv">
            <span className="k">Chênh SJC − thế giới</span>
            <span className="v mono">
              {fmtTr(latest.mieng_sell - worldTr)} tr
            </span>
          </div>
        </div>

        <div className="panel panel-pad">
          <div className="panel-head" style={{ padding: 0, border: 0, marginBottom: 10 }}>
            <h2>🧮 Quy đổi nhanh</h2>
          </div>
          <Converter latest={latest} />
        </div>
      </div>
    </div>
  );
}
