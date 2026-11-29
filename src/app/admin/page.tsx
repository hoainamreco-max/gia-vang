import { redirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AdminForm from "@/components/AdminForm";
import IdleTimeout from "@/components/IdleTimeout";
import { getPrices } from "@/lib/data";
import { createClient, hasSupabaseEnv } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quản trị giá — Vàng & Tài sản" };

export default async function AdminPage() {
  if (!hasSupabaseEnv()) redirect("/");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const isAdmin = user.email === process.env.ADMIN_EMAIL;
  const prices = await getPrices();
  const latest = prices.length ? prices[prices.length - 1] : null;

  return (
    <>
      <IdleTimeout minutes={10} />
      <Header email={user.email ?? null} />
      <main className="container" style={{ padding: "28px 16px" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Quản trị giá vàng</h1>
        {isAdmin ? (
          <AdminForm latest={latest} />
        ) : (
          <div className="panel panel-pad" style={{ color: "var(--muted)" }}>
            Trang này chỉ dành cho chủ trang. Đặt email của bạn vào biến{" "}
            <code>ADMIN_EMAIL</code> để có quyền cập nhật giá tay.
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
