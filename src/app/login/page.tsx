import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Đăng nhập — Vàng & Tài sản" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ timeout?: string }>;
}) {
  const sp = await searchParams;
  const notice = sp.timeout
    ? "Bạn đã được tự động đăng xuất sau 10 phút không thao tác để bảo vệ tài khoản. Vui lòng đăng nhập lại."
    : undefined;
  return <AuthForm mode="login" notice={notice} />;
}
