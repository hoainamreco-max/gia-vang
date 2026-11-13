"use client";

import { useState } from "react";
import {
  fmtTr,
  fmtVnd,
  unitInLuong,
  worldTrPerLuong,
  type AssetType,
  type PriceRow,
  type Unit,
} from "@/lib/gold";

export default function Converter({ latest }: { latest: PriceRow }) {
  const [qty, setQty] = useState("1");
  const [type, setType] = useState<AssetType>("mieng");
  const [unit, setUnit] = useState<Unit>("luong");

  const sellPerLuong =
    type === "mieng"
      ? latest.mieng_sell
      : type === "nhan"
        ? latest.nhan_sell
        : worldTrPerLuong(latest.world_usd, latest.usd_vnd);

  const n = parseFloat(qty.replace(",", ".")) || 0;
  const valueTr = n * unitInLuong(unit) * sellPerLuong;

  return (
    <div>
      <div className="conv-row">
        <div className="field">
          <label>Số lượng</label>
          <input
            className="input"
            inputMode="decimal"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
          />
        </div>
        <div className="field">
          <label>Đơn vị</label>
          <select
            className="select"
            value={unit}
            onChange={(e) => setUnit(e.target.value as Unit)}
          >
            <option value="luong">Lượng</option>
            <option value="chi">Chỉ</option>
            <option value="oz">Oz (thế giới)</option>
          </select>
        </div>
      </div>
      <div className="field" style={{ marginBottom: 12 }}>
        <label>Loại vàng</label>
        <select
          className="select"
          value={type}
          onChange={(e) => setType(e.target.value as AssetType)}
        >
          <option value="mieng">Vàng miếng SJC</option>
          <option value="nhan">Vàng nhẫn 9999</option>
          <option value="world">Vàng thế giới (quy đổi)</option>
        </select>
      </div>

      <div className="conv-result">
        <div style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
          Giá trị ước tính (theo giá bán ra)
        </div>
        <div className="big mono">{fmtTr(valueTr)} triệu</div>
        <div style={{ fontSize: "0.85rem", color: "var(--faint)" }} className="mono">
          ≈ {fmtVnd(valueTr * 1e6)} đ
        </div>
      </div>
    </div>
  );
}
