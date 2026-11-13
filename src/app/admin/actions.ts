"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { estimateNhanFromSjc } from "@/lib/gold";

export interface AdminState {
  error?: string;
  message?: string;
}

function num(v: FormDataEntryValue | null): number {
  return parseFloat(String(v ?? "").replace(",", ".")) || 0;
}
function todayVN(): string {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

export async function saveManualPrices(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!user || !adminEmail || user.email !== adminEmail) {
    return { error: "Bạn không có quyền cập nhật giá." };
  }

  const mieng_buy = num(formData.get("mieng_buy"));
  const mieng_sell = num(formData.get("mieng_sell"));
  let nhan_buy = num(formData.get("nhan_buy"));
  let nhan_sell = num(formData.get("nhan_sell"));
  const date = String(formData.get("date") || "") || todayVN();

  if (mieng_sell <= 0) return { error: "Nhập giá bán SJC hợp lệ." };
  if (nhan_sell <= 0) {
    const est = estimateNhanFromSjc(mieng_sell);
    nhan_buy = nhan_buy || est.buy;
    nhan_sell = est.sell;
  }

  // lấy world + fx hiện tại để lưu kèm
  let world_usd = 0,
    usd_vnd = 0;
  try {
    const [x, f] = await Promise.all([
      fetch("https://api.gold-api.com/price/XAU", { cache: "no-store" }).then(
        (r) => r.json(),
      ),
      fetch("https://open.er-api.com/v6/latest/USD", { cache: "no-store" }).then(
        (r) => r.json(),
      ),
    ]);
    world_usd = Number(x?.price) || 0;
    usd_vnd = Number(f?.rates?.VND) || 0;
  } catch {
    // nếu lỗi mạng, giữ giá world của bản ghi cùng ngày (nếu có)
  }

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("prices")
    .select("world_usd,usd_vnd")
    .eq("date", date)
    .maybeSingle();
  if (!world_usd && existing) world_usd = Number(existing.world_usd) || 0;
  if (!usd_vnd && existing) usd_vnd = Number(existing.usd_vnd) || 0;

  const { error } = await admin.from("prices").upsert(
    {
      date,
      world_usd,
      usd_vnd,
      mieng_buy,
      mieng_sell,
      nhan_buy,
      nhan_sell,
      source: "manual",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "date" },
  );
  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath("/admin");
  return { message: `Đã lưu giá ngày ${date}.` };
}
