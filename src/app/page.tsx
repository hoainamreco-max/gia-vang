import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Ticker from "@/components/Ticker";
import Tabs from "@/components/Tabs";
import PriceBoard from "@/components/PriceBoard";
import GoldChart from "@/components/GoldChart";
import Analysis from "@/components/Analysis";
import Footer from "@/components/Footer";
import { getPrices, getAnalysis } from "@/lib/data";
import { createClient, hasSupabaseEnv } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function getEmail(): Promise<string | null> {
  if (!hasSupabaseEnv()) return null;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user?.email ?? null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const [prices, analysis, email] = await Promise.all([
    getPrices(),
    getAnalysis(),
    getEmail(),
  ]);
  const latest = prices.length ? prices[prices.length - 1] : null;

  return (
    <>
      <Header email={email} />
      <Hero latest={latest} />
      <Ticker latest={latest} />

      <main className="container" style={{ paddingBottom: 20 }}>
        <Tabs
          items={[
            { label: "Bảng giá", content: <PriceBoard latest={latest} /> },
            {
              label: "Biểu đồ",
              content: (
                <div className="panel panel-pad">
                  <div
                    className="panel-head"
                    style={{ padding: 0, border: 0, marginBottom: 12 }}
                  >
                    <h2>Biểu đồ xu hướng theo tháng</h2>
                  </div>
                  <GoldChart prices={prices} />
                </div>
              ),
            },
            {
              label: "Phân tích",
              content: <Analysis analysis={analysis} prices={prices} />,
            },
          ]}
        />
      </main>

      <Footer />
    </>
  );
}
