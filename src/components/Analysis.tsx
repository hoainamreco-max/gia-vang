import type { Analysis as AnalysisData } from "@/lib/data";
import { fmtSignedTr, fmtPct, type PriceRow } from "@/lib/gold";

export default function Analysis({
  analysis,
  prices,
}: {
  analysis: AnalysisData | null;
  prices: PriceRow[];
}) {
  const last = prices[prices.length - 1];
  const prev = prices[prices.length - 2];
  const chg = last && prev ? last.mieng_sell - prev.mieng_sell : 0;
  const chgPct = last && prev && prev.mieng_sell ? (chg / prev.mieng_sell) * 100 : 0;

  const trend =
    analysis?.trend ?? (chg > 0.3 ? "up" : chg < -0.3 ? "down" : "flat");
  const trendPill =
    trend === "up"
      ? { cls: "trend-up", txt: "▲ Xu hướng TĂNG" }
      : trend === "down"
        ? { cls: "trend-down", txt: "▼ Xu hướng GIẢM" }
        : { cls: "trend-flat", txt: "● Đi ngang" };

  return (
    <div className="panel panel-pad">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          flexWrap: "wrap",
          marginBottom: 14,
        }}
      >
        <span className={`trend-pill ${trendPill.cls}`}>{trendPill.txt}</span>
        <span className="mono" style={{ color: "var(--muted)" }}>
          Thay đổi gần nhất: {fmtSignedTr(chg)} tr ({fmtPct(chgPct)})
        </span>
        {analysis && (
          <span style={{ marginLeft: "auto", fontSize: "0.8rem", color: "var(--faint)" }}>
            Cập nhật:{" "}
            {new Date(analysis.updated_at).toLocaleString("vi-VN")}
          </span>
        )}
      </div>

      {analysis?.summary && (
        <p style={{ fontSize: "1.02rem", marginTop: 0 }}>{analysis.summary}</p>
      )}

      <div className="an-grid" style={{ marginTop: 12 }}>
        <div className="an-card">
          <h3>📅 Tuần tới</h3>
          <p>{analysis?.week_outlook ?? "Chưa có phân tích."}</p>
        </div>
        <div className="an-card">
          <h3>🗓️ Tháng tới</h3>
          <p>{analysis?.month_outlook ?? "Chưa có phân tích."}</p>
        </div>
        <div className="an-card">
          <h3>🌐 Yếu tố tác động (Fed · EU · Địa chính trị)</h3>
          <p>{analysis?.drivers ?? "Chưa có dữ liệu."}</p>
        </div>
        <div className="an-card">
          <h3>📊 Phân tích kỹ thuật</h3>
          <p>{analysis?.technical ?? "Chưa có dữ liệu."}</p>
        </div>
      </div>

      <p className="disclaimer">
        * Thông tin chỉ mang tính tham khảo, không phải lời khuyên đầu tư. Giá
        vàng biến động theo thị trường; hãy cân nhắc kỹ trước khi quyết định.
      </p>
    </div>
  );
}
