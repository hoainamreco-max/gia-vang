import { createClient } from "@supabase/supabase-js";

/**
 * Client quyền admin (service_role) — CHỈ dùng phía server (cron).
 * Bỏ qua RLS để ghi bảng giá. Không bao giờ import ở client.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
