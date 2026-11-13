"use client";

import { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { fmtTr, worldTrPerLuong, type PriceRow } from "@/lib/gold";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
);

const GOLD = "#e8c060";
const VIOLET = "#9f8bf5";

export default function GoldChart({ prices }: { prices: PriceRow[] }) {
  const { labels, vn, world } = useMemo(() => {
    // gom theo tháng, lấy bản ghi cuối cùng của mỗi tháng
    const byMonth = new Map<string, PriceRow>();
    for (const p of prices) {
      const key = p.date.slice(0, 7); // YYYY-MM
      byMonth.set(key, p);
    }
    const keys = [...byMonth.keys()].sort();
    const labels = keys.map((k) => {
      const [y, m] = k.split("-");
      return `${m}/${y}`;
    });
    const vn = keys.map((k) => +byMonth.get(k)!.mieng_sell.toFixed(2));
    const world = keys.map((k) => {
      const r = byMonth.get(k)!;
      return +worldTrPerLuong(r.world_usd, r.usd_vnd).toFixed(2);
    });
    return { labels, vn, world };
  }, [prices]);

  const data: ChartData<"line"> = {
    labels,
    datasets: [
      {
        label: "SJC bán ra (VN)",
        data: vn,
        borderColor: GOLD,
        backgroundColor: "rgba(232,192,96,0.12)",
        fill: true,
        tension: 0.3,
        borderWidth: 2.5,
        pointRadius: 2,
        pointHoverRadius: 5,
      },
      {
        label: "Thế giới quy đổi",
        data: world,
        borderColor: VIOLET,
        backgroundColor: "rgba(159,139,245,0.08)",
        fill: true,
        tension: 0.3,
        borderWidth: 2.5,
        pointRadius: 2,
        pointHoverRadius: 5,
      },
    ],
  };

  const options: ChartOptions<"line"> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            `${ctx.dataset.label}: ${fmtTr(ctx.parsed.y ?? 0)} tr/lượng`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: "rgba(150,150,180,0.12)" },
        ticks: { color: "#9b93b8" },
      },
      y: {
        grid: { color: "rgba(150,150,180,0.12)" },
        ticks: {
          color: "#9b93b8",
          callback: (v) => `${v}`,
        },
        title: { display: true, text: "triệu đồng / lượng", color: "#9b93b8" },
      },
    },
  };

  if (labels.length === 0) {
    return (
      <p style={{ color: "var(--muted)" }}>Chưa có dữ liệu lịch sử để vẽ biểu đồ.</p>
    );
  }

  return (
    <div>
      <div className="chart-legend">
        <span className="lg">
          <span className="sw" style={{ background: GOLD }} /> SJC bán ra (Việt
          Nam)
        </span>
        <span className="lg">
          <span className="sw" style={{ background: VIOLET }} /> Vàng thế giới
          (quy đổi)
        </span>
      </div>
      <div className="chart-box">
        <Line data={data} options={options} />
      </div>
    </div>
  );
}
