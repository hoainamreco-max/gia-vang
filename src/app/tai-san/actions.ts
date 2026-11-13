"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const TYPES = ["mieng", "nhan", "world"];
const UNITS = ["luong", "chi", "oz"];

function num(v: FormDataEntryValue | null): number {
  return parseFloat(String(v ?? "").replace(",", ".")) || 0;
}

export async function addHoldingAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const asset_type = String(formData.get("asset_type") || "mieng");
  const unit = String(formData.get("unit") || "luong");

  const row = {
    user_id: user.id,
    label: String(formData.get("label") || "").trim() || "Khoản vàng",
    asset_type: TYPES.includes(asset_type) ? asset_type : "mieng",
    unit: UNITS.includes(unit) ? unit : "luong",
    quantity: num(formData.get("quantity")),
    buy_price: num(formData.get("buy_price")),
    buy_date: String(formData.get("buy_date") || "") || null,
    note: String(formData.get("note") || "").trim() || null,
  };

  await supabase.from("holdings").insert(row);
  revalidatePath("/tai-san");
}

export async function deleteHoldingAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  if (!id) return;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("holdings").delete().eq("id", id);
  revalidatePath("/tai-san");
}
