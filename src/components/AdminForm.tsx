"use client";

import { useActionState } from "react";
import { saveManualPrices, type AdminState } from "@/app/admin/actions";
import type { PriceRow } from "@/lib/gold";

export default function AdminForm({ latest }: { latest: PriceRow | null }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(
    saveManualPrices,
    {},
  );
  return (
    <form action={action} className="form-card">
      <h2 style={{ margin: "0 0 4px", fontSize: "1.05rem" }}>
        Cập nhật giá vàng trong nước (nhập tay)
      </h2>
      <p style={{ color: "var(--muted)", marginTop: 0, fontSize: "0.9rem" }}>
        Nhập theo đơn vị <b>triệu đồng / lượng</b>. Để trống giá nhẫn thì hệ thống
        tự suy ra từ giá SJC. Giá thế giới &amp; tỷ giá lấy tự động.
      </p>
      <div className="form-grid">
        <div className="field">
          <label>Ngày</label>
          <input
            className="input"
            name="date"
            type="date"
            defaultValue={latest?.date}
          />
        </div>
        <div />
        <div className="field">
          <label>SJC mua vào</label>
          <input
            className="input"
            name="mieng_buy"
            inputMode="decimal"
            defaultValue={latest?.mieng_buy}
          />
        </div>
        <div className="field">
          <label>SJC bán ra</label>
          <input
            className="input"
            name="mieng_sell"
            inputMode="decimal"
            defaultValue={latest?.mieng_sell}
          />
        </div>
        <div className="field">
          <label>Nhẫn mua vào (tuỳ chọn)</label>
          <input
            className="input"
            name="nhan_buy"
            inputMode="decimal"
            defaultValue={latest?.nhan_buy}
          />
        </div>
        <div className="field">
          <label>Nhẫn bán ra (tuỳ chọn)</label>
          <input
            className="input"
            name="nhan_sell"
            inputMode="decimal"
            defaultValue={latest?.nhan_sell}
          />
        </div>
      </div>

      {state.error && (
        <div className="auth-error" style={{ marginTop: 12 }}>
          {state.error}
        </div>
      )}
      {state.message && (
        <div className="auth-ok" style={{ marginTop: 12 }}>
          {state.message}
        </div>
      )}

      <div className="form-actions">
        <button className="btn btn-gold" type="submit" disabled={pending}>
          {pending ? "Đang lưu…" : "Lưu giá"}
        </button>
      </div>
    </form>
  );
}
