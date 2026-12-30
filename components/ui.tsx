"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import Ic from "./Icons";
import { avc, ini } from "./utils";

export function Avatar({ n, s = 40 }: { n: string; s?: number }) {
  const [bg, fg] = avc(n);
  return (
    <span className="avatar" aria-hidden="true"
      style={{ width: s, height: s, background: bg, color: fg, fontSize: s * 0.36 }}>
      {ini(n)}
    </span>
  );
}

export function Stat({ lab, val, small, ic, cls = "" }: {
  lab: string; val: ReactNode; small: ReactNode; ic: string;
  /* legacy rainbow props accepted but ignored — KPI cards are uniform in v9 */
  bg?: string; fg?: string; col?: string; cls?: string;
}) {
  return (
    <div className={"stat anim " + cls}>
      <span className="lab">{lab}</span>
      <b>{val}</b>
      <small>{small}</small>
      <span className="ic"><Ic n={ic} s={18} /></span>
    </div>
  );
}

export function Empty({ ic, text, desc, cta, bare }: {
  ic: string; text: string; desc?: string;
  cta?: { href: string; label: string }; bare?: boolean;
}) {
  const inner = (
    <>
      <div className="big"><Ic n={ic} s={20} w={1.6} /></div>
      <h3>{text}</h3>
      {desc && <p>{desc}</p>}
      {cta && <Link href={cta.href} className="btn btn-ghost btn-sm">{cta.label}</Link>}
    </>
  );
  return bare
    ? <div className="empty bare anim">{inner}</div>
    : <div className="card empty anim">{inner}</div>;
}

export function SearchBar({ value, onChange, label, placeholder }: {
  value: string; onChange: (v: string) => void; label: string; placeholder: string;
}) {
  return (
    <span className="inlineSearch" style={{ display: "block" }}>
      <Ic n="search" s={16} />
      <input aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </span>
  );
}

export function StatusPill({ status, reason }: { status: string; reason?: string }) {
  return (
    <span className={"pill " + status}>
      <span className="sdot" aria-hidden="true" />
      {status}{reason ? " · " + reason : ""}
    </span>
  );
}

/** Scroll to + focus the first field of an inline creation form. */
export function scrollToForm(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  const first = el.querySelector<HTMLElement>("input,select,textarea");
  setTimeout(() => first?.focus({ preventScroll: true }), 450);
}
