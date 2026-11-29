"use client";

import { useState, useTransition } from "react";
import {
  fmtTr,
  fmtSignedTr,
  fmtPct,
  valuateHolding,
  UNIT_LABEL,
  TYPE_LABEL,
  type AssetType,
  type Holding,
  type PriceRow,
  type Unit,
} from "@/lib/gold";
import { addHoldingAction, deleteHoldingAction } from "@/app/tai-san/actions";

export default function AssetsManager({
  holdings,
  latest,
}: {
  holdings: Holding[];
  latest: PriceRow | null;
}) {
  const [label, setLabel] = useState("");
  const [type, setType] = useState<AssetType>("mieng");
  const [unit, setUnit] = useState<Unit>("luong");
  const [qty, setQty] = useState("1");
  const [buy, setBuy] = useState("");
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();

  const preview = valuateHolding(
    {
      id: "preview",
      label,
      asset_type: type,
      unit,
      quantity: parseFloat(qty.replace(",", ".")) || 0,
      buy_price: parseFloat(buy.replace(",", ".")) || 0,
      buy_date: null,
      note: null,
    },
    latest,
  );

  function reset() {
    setLabel("");
    setQty("1");
    setBuy("");
    setNote("");
  }

  // Tổng cộng cả danh mục
  let totalCost = 0;
  let totalValue = 0;
  for (const h of holdings) {
    const v = valuateHolding(h, latest);
    totalCost += v.cost;
    totalValue += v.value;
  }
  const totalPl = totalValue - totalCost;
  const totalPlPct = totalCost > 0 ? (totalPl / totalCost) * 100 : 0;

  return (
    <>
      {/* FORM THÊM */}
      <div className="form-card section-gap">
        <h2 style={{ margin: "0 0 14px", fontSize: "1.05rem" }}>
          ➕ Thêm khoản vàng
        </h2>
        <form
          action={(fd) =>
            startTransition(async () => {
              await addHoldingAction(fd);
              reset();
            })
          }
        >
          <div className="form-grid">
            <div className="field">
              <label>Tên khoản (tuỳ chọn)</label>
              <input
                className="input"
                name="label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="VD: Vàng cưới, mua tháng 3…"
              />
            </div>
            <div className="field">
              <label>Loại vàng</label>
              <select
                className="select"
                name="asset_type"
                value={type}
                onChange={(e) => setType(e.target.value as AssetType)}
              >
                <option value="mieng">Vàng miếng SJC</option>
                <option value="nhan">Vàng nhẫn 9999</option>
                <option value="world">Vàng thế giới</option>
              </select>
            </div>
            <div className="field">
              <label>Số lượng</label>
              <input
                className="input"
                name="quantity"
                inputMode="decimal"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Đơn vị</label>
              <select
                className="select"
                name="unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as Unit)}
              >
                <option value="luong">Lượng</option>
                <option value="chi">Chỉ</option>
                <option value="oz">Oz (thế giới)</option>
              </select>
            </div>
            <div className="field">
              <label>Giá mua mỗi {UNIT_LABEL[unit]} (triệu đồng)</label>
              <input
                className="input"
                name="buy_price"
                inputMode="decimal"
                value={buy}
                onChange={(e) => setBuy(e.target.value)}
                placeholder="VD: 118.5"
              />
            </div>
            <div className="field">
              <label>Ngày mua (tuỳ chọn)</label>
              <input className="input" name="buy_date" type="date" />
            </div>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label>Ghi chú (tuỳ chọn)</label>
              <input
                className="input"
                name="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Mua ở đâu, cho ai…"
              />
            </div>
          </div>

          {preview.cost > 0 && (
            <div className="conv-result" style={{ marginTop: 14 }}>
              <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
                Vốn: <b className="mono">{fmtTr(preview.cost)} tr</b> · Giá trị
                hiện tại: <b className="mono">{fmtTr(preview.value)} tr</b> ·{" "}
                Lãi/lỗ:{" "}
                <b className={`mono ${preview.pl >= 0 ? "up" : "down"}`}>
                  {fmtSignedTr(preview.pl)} tr ({fmtPct(preview.plPct)})
                </b>
              </span>
            </div>
          )}

          <div className="form-actions">
            <button className="btn btn-gold" type="submit" disabled={pending}>
              {pending ? "Đang lưu…" : "Lưu khoản vàng"}
            </button>
          </div>
        </form>
      </div>

      {/* DANH SÁCH */}
      <div className="panel">
        <div className="panel-head">
          <h2>Danh mục của tôi</h2>
        </div>
        {holdings.length === 0 ? (
          <div className="empty">
            <div className="big">🪙</div>
            <p>Chưa có khoản vàng nào. Thêm khoản đầu tiên ở trên nhé!</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="ptable">
              <thead>
                <tr>
                  <th>Khoản</th>
                  <th>Số lượng</th>
                  <th>Giá vốn</th>
                  <th>Vốn</th>
                  <th>Giá trị</th>
                  <th>Lãi / Lỗ</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => {
                  const v = valuateHolding(h, latest);
                  return (
                    <tr className="holding-row" key={h.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{h.label}</div>
                        <span className="tag">{TYPE_LABEL[h.asset_type]}</span>{" "}
                        {h.buy_date && (
                          <span className="unit">
                            {new Date(h.buy_date).toLocaleDateString("vi-VN")}
                          </span>
                        )}
                        {h.note && (
                          <div className="unit" style={{ marginTop: 3 }}>
                            {h.note}
                          </div>
                        )}
                      </td>
                      <td className="mono">
                        {h.quantity} {UNIT_LABEL[h.unit]}
                      </td>
                      <td className="mono">{fmtTr(h.buy_price)}</td>
                      <td className="mono">{fmtTr(v.cost)}</td>
                      <td className="mono price-sell">{fmtTr(v.value)}</td>
                      <td className={`mono ${v.pl >= 0 ? "up" : "down"}`}>
                        {fmtSignedTr(v.pl)}
                        <div className="unit">{fmtPct(v.plPct)}</div>
                      </td>
                      <td>
                        <form action={deleteHoldingAction}>
                          <input type="hidden" name="id" value={h.id} />
                          <button
                            className="btn btn-danger btn-sm"
                            type="submit"
                            title="Xoá"
                          >
                            Xoá
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="total-row">
                  <td colSpan={3}>
                    <b>Tổng cộng · {holdings.length} khoản</b>
                  </td>
                  <td className="mono">
                    <b>{fmtTr(totalCost)}</b>
                  </td>
                  <td className="mono price-sell">
                    <b>{fmtTr(totalValue)}</b>
                  </td>
                  <td className={`mono ${totalPl >= 0 ? "up" : "down"}`}>
                    <b>{fmtSignedTr(totalPl)}</b>
                    <div className="unit">{fmtPct(totalPlPct)}</div>
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
