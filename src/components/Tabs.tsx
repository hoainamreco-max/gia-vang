"use client";

import { useState, type ReactNode } from "react";

export default function Tabs({
  items,
}: {
  items: { label: string; content: ReactNode }[];
}) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="tabs-bar">
        {items.map((it, i) => (
          <button
            key={it.label}
            className={`tab ${i === active ? "active" : ""}`}
            onClick={() => setActive(i)}
          >
            {it.label}
          </button>
        ))}
      </div>
      <div>{items[active]?.content}</div>
    </div>
  );
}
