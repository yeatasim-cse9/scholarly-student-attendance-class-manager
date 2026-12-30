"use client";
import Link from "next/link";
import Ic from "./Icons";
import { crumbFor } from "./nav";
import { t } from "./utils";
import type { Lang } from "./types";

export default function Header({ path, lang, dark, onToggleDark, q, setQ, highPri,
  collapsed, onToggleCollapse, onOpenDrawer, schoolName }: {
  path: string; lang: Lang; dark: boolean; onToggleDark: () => void;
  q: string; setQ: (v: string) => void; highPri: number;
  collapsed: boolean; onToggleCollapse: () => void; onOpenDrawer: () => void; schoolName: string;
}) {
  const c = crumbFor(path);
  const searchable = ["/students", "/attendance", "/audit"].includes(path);
  const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button type="button" className="iconbtn hamburger" aria-label="Open menu" onClick={onOpenDrawer}>
          <Ic n="menu" s={20} />
        </button>
        <button type="button" className="iconbtn collapseBtn"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed} onClick={onToggleCollapse}>
          <Ic n={collapsed ? "panelOpen" : "panelClose"} s={19} />
        </button>
        <span className="crumb">{t(lang, c.group)} &nbsp;/&nbsp; <b>{t(lang, c.page)}</b></span>
        <span className="mtop">
          <span className="cap"><Ic n="cap" s={24} /></span>
          <b>{schoolName}</b>
          <span className="pill">Scholarly</span>
        </span>
        <span className="sp" />
        {searchable && (
          <span className="search">
            <Ic n="search" s={16} />
            <input aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)}
              placeholder={t(lang, "search")} />
          </span>
        )}
        <span className="datechip"><Ic n="cal" s={15} />{t(lang, "today")}: {today}</span>
        <button type="button" className="iconbtn" onClick={onToggleDark}
          aria-label={t(lang, dark ? "lightMode" : "darkMode")}
          title={t(lang, dark ? "lightMode" : "darkMode")}>
          <Ic n={dark ? "sun" : "moon"} s={19} />
        </button>
        <Link href="/announcements" className="iconbtn" aria-label={t(lang, "announcements")}>
          <Ic n="bell" s={19} />
          {highPri > 0 && <span className="bdg" />}
        </Link>
      </div>
    </header>
  );
}
