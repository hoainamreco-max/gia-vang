import { redirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AssetsManager from "@/components/AssetsManager";
import IdleTimeout from "@/components/IdleTimeout";
import { getPrices } from "@/lib/data";
import { createClient, hasSupabaseEnv } from "@/lib/supabase/server";
import {
  fmtTr,
  fmtSignedTr,
  fmtPct,
  valuateHolding,
  type Holding,
} from "@/lib/gold";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tài sản của tôi — Vàng & Tài sản" };

export default async function AssetsPage() {
  if (!hasSupabaseEnv()) {
    return (
      <>
        <Header email={null} />
        <main className="container" style={{ padding: "40px 16px" }}>
          <div className="panel panel-pad">
            Chưa cấu hình Supabase. Hãy điền biến môi trường trong .env.local.
          </div>
        </main>
      </>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: holdingsData }, prices] = await Promise.all([
    supabase
      .from("holdings")
      .select("*")
      .order("created_at", { ascending: false }),
    getPrices(),
  ]);
  const holdings = (holdingsData ?? []) as Holding[];
  const latest = prices.length ? prices[prices.length - 1] : null;

  let totalCost = 0;
  let totalValue = 0;
  for (const h of holdings) {
    const v = valuateHolding(h, latest);
    totalCost += v.cost;
    totalValue += v.value;
  }
  const totalPl = totalValue - totalCost;
  const totalPlPct = totalCost > 0 ? (totalPl / totalCost) * 100 : 0;

  return (
    <>
      <IdleTimeout minutes={10} />
      <Header email={user.email ?? null} />
      <main className="container" style={{ padding: "28px 16px 10px" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: 800, margin: "0 0 4px" }}>
          Tài sản vàng của tôi
        </h1>
        <p style={{ color: "var(--muted)", marginTop: 0 }}>
          Chỉ mình bạn ({user.email}) xem được danh mục này. Phiên sẽ tự
          đăng xuất sau 10 phút không thao tác để bảo mật.
        </p>

        <div className="summary-grid">
          <div className="sum-card">
            <div className="lbl">Tổng vốn đã mua</div>
            <div className="num mono">{fmtTr(totalCost)} tr</div>
            <div className="sub">{holdings.length} khoản vàng</div>
          </div>
          <div className="sum-card">
            <div className="lbl">Giá trị hiện tại</div>
            <div className="num mono" style={{ color: "var(--gold)" }}>
              {fmtTr(totalValue)} tr
            </div>
            <div className="sub">
              {latest
                ? `Theo giá ${new Date(latest.date).toLocaleDateString("vi-VN")}`
                : "Chưa có giá"}
            </div>
          </div>
          <div className="sum-card">
            <div className="lbl">Lãi / Lỗ</div>
            <div
              className={`num mono ${totalPl >= 0 ? "up" : "down"}`}
            >
              {fmtSignedTr(totalPl)} tr
            </div>
            <div className={`sub ${totalPl >= 0 ? "up" : "down"}`}>
              {fmtPct(totalPlPct)}
            </div>
          </div>
        </div>

        <AssetsManager holdings={holdings} latest={latest} />
      </main>
      <Footer />
    </>
  );
}
