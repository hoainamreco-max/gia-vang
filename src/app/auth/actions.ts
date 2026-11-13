"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export interface AuthState {
  error?: string;
  message?: string;
}

function readCreds(formData: FormData) {
  const email = String(formData.get("email") || "").trim();
  const password = String(formData.get("password") || "");
  return { email, password };
}

export async function signInAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { email, password } = readCreds(formData);
  if (!email || !password) return { error: "Vui lòng nhập email và mật khẩu." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: viAuthError(error.message) };
  }
  revalidatePath("/", "layout");
  redirect("/tai-san");
}

export async function signUpAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { email, password } = readCreds(formData);
  if (!email || !password) return { error: "Vui lòng nhập email và mật khẩu." };
  if (password.length < 6)
    return { error: "Mật khẩu cần ít nhất 6 ký tự." };

  const supabase = await createClient();
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (await headers()).get("origin") ||
    "";

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/confirm` },
  });
  if (error) return { error: viAuthError(error.message) };

  // Nếu Supabase tắt "Confirm email" → có session ngay → vào thẳng.
  if (data.session) {
    revalidatePath("/", "layout");
    redirect("/tai-san");
  }
  return {
    message:
      "Đăng ký thành công! Hãy mở email và bấm vào liên kết xác thực để kích hoạt tài khoản, sau đó đăng nhập.",
  };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

function viAuthError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login")) return "Email hoặc mật khẩu không đúng.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return "Email này đã được đăng ký. Hãy đăng nhập.";
  if (m.includes("email not confirmed"))
    return "Email chưa được xác thực. Vui lòng kiểm tra hộp thư.";
  if (m.includes("rate limit")) return "Thao tác quá nhanh, thử lại sau ít phút.";
  return msg;
}
