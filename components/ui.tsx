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

export function Stat({ lab, val, small, ic, bg, fg, col, cls = "" }: {
  lab: string; val: ReactNode; small: ReactNode; ic: string; bg: string; fg: string; col: string; cls?: string;
}) {
  return (
    <div className={"stat anim " + cls} style={{ borderTopColor: col }}>
      <span className="lab">{lab}</span>
      <b>{val}</b>
      <small>{small}</small>
      <span className="ic" style={{ background: bg, color: fg }}><Ic n={ic} s={21} /></span>
    </div>
  );
}

export function Empty({ ic, text, cta }: { ic: string; text: string; cta?: { href: string; label: string } }) {
  return (
    <div className="card empty anim">
      <div className="big"><Ic n={ic} s={42} w={1.4} /></div>
      <div>{text}</div>
      {cta && <Link href={cta.href} className="btn">{cta.label}</Link>}
    </div>
  );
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
