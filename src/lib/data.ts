import { createClient, hasSupabaseEnv } from "@/lib/supabase/server";
import type { PriceRow } from "@/lib/gold";

export interface Analysis {
  trend: string | null;
  week_outlook: string | null;
  month_outlook: string | null;
  drivers: string | null;
  technical: string | null;
  summary: string | null;
  updated_at: string;
}

export async function getPrices(): Promise<PriceRow[]> {
  if (!hasSupabaseEnv()) return [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("prices")
      .select("*")
      .order("date", { ascending: true });
    return (data ?? []) as PriceRow[];
  } catch {
    return [];
  }
}

export async function getAnalysis(): Promise<Analysis | null> {
  if (!hasSupabaseEnv()) return null;
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("analysis")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return (data as Analysis) ?? null;
  } catch {
    return null;
  }
}
