"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Tự đăng xuất sau một khoảng không thao tác, để bảo vệ tài khoản khi
 * người dùng rời máy mà quên đăng xuất. Mặc định 10 phút.
 */
export default function IdleTimeout({
  minutes = 10,
}: {
  minutes?: number;
}) {
  useEffect(() => {
    const timeoutMs = minutes * 60 * 1000;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const logout = async () => {
      try {
        const supabase = createClient();
        await supabase.auth.signOut();
      } catch {
        // bỏ qua — vẫn chuyển về trang đăng nhập bên dưới
      }
      window.location.replace("/login?timeout=1");
    };

    const reset = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(logout, timeoutMs);
    };

    const events: (keyof WindowEventMap)[] = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "click",
    ];
    events.forEach((e) =>
      window.addEventListener(e, reset, { passive: true }),
    );

    const onVisible = () => {
      if (document.visibilityState === "visible") reset();
    };
    document.addEventListener("visibilitychange", onVisible);

    reset();

    return () => {
      if (timer) clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [minutes]);

  return null;
}
