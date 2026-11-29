"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  signInAction,
  signUpAction,
  type AuthState,
} from "@/app/auth/actions";

export default function AuthForm({
  mode,
  notice,
}: {
  mode: "login" | "register";
  notice?: string;
}) {
  const isLogin = mode === "login";
  const action = isLogin ? signInAction : signUpAction;
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    action,
    {},
  );

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="auth-logo-mark">◆</span> Vàng &amp; Tài sản
        </div>
        <h1 className="auth-title">
          {isLogin ? "Đăng nhập" : "Tạo tài khoản"}
        </h1>
        <p className="auth-sub">
          {isLogin
            ? "Đăng nhập để quản lý tài sản vàng của riêng bạn."
            : "Đăng ký bằng email để theo dõi tài sản của bạn — riêng tư, không ai khác xem được."}
        </p>

        {notice && (
          <div className="auth-note" role="status">
            {notice}
          </div>
        )}

        <form action={formAction} className="auth-form">
          <label className="auth-label">
            Email
            <input
              className="auth-input"
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="ban@email.com"
            />
          </label>
          <label className="auth-label">
            Mật khẩu
            <input
              className="auth-input"
              type="password"
              name="password"
              required
              autoComplete={isLogin ? "current-password" : "new-password"}
              placeholder={isLogin ? "••••••••" : "Ít nhất 6 ký tự"}
              minLength={6}
            />
          </label>

          {state.error && <div className="auth-error">{state.error}</div>}
          {state.message && <div className="auth-ok">{state.message}</div>}

          <button className="auth-btn" type="submit" disabled={pending}>
            {pending
              ? "Đang xử lý…"
              : isLogin
                ? "Đăng nhập"
                : "Đăng ký"}
          </button>
        </form>

        <div className="auth-switch">
          {isLogin ? (
            <>
              Chưa có tài khoản?{" "}
              <Link href="/register">Đăng ký ngay</Link>
            </>
          ) : (
            <>
              Đã có tài khoản?{" "}
              <Link href="/login">Đăng nhập</Link>
            </>
          )}
        </div>
        <div className="auth-back">
          <Link href="/">← Về trang giá vàng</Link>
        </div>
      </div>
    </div>
  );
}
