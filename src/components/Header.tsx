import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { signOutAction } from "@/app/auth/actions";

export default function Header({ email }: { email: string | null }) {
  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Link href="/" className="brand">
          <span className="brand-mark">◆</span>
          <span>
            Vàng&nbsp;<span style={{ color: "var(--gold)" }}>&amp;</span>&nbsp;Tài
            sản
          </span>
        </Link>

        <nav className="nav">
          <Link className="nav-link" href="/">
            Bảng giá
          </Link>
          <Link className="nav-link" href="/tai-san">
            Tài sản của tôi
          </Link>
        </nav>

        <div className="header-actions">
          <ThemeToggle />
          {email ? (
            <>
              <span className="user-chip">
                <span className="avatar">
                  {email.charAt(0).toUpperCase()}
                </span>
                <span className="uemail">{email}</span>
              </span>
              <form action={signOutAction}>
                <button className="btn btn-ghost btn-sm" type="submit">
                  Đăng xuất
                </button>
              </form>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost btn-sm" href="/login">
                Đăng nhập
              </Link>
              <Link className="btn btn-gold btn-sm" href="/register">
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
