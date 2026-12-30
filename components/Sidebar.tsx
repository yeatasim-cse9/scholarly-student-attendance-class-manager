"use client";
import Link from "next/link";
import Ic from "./Icons";
import { GROUPS } from "./nav";
import { ini, t } from "./utils";
import type { Lang, Me } from "./types";

export default function Sidebar({ me, admin, lang, path, schoolName, drawer, onClose, onLogout }: {
  me: Me; admin: boolean; lang: Lang; path: string; schoolName: string;
  drawer?: boolean; onClose?: () => void; onLogout: () => void;
}) {
  return (
    <aside className={"sidebar" + (drawer ? " drawer" : "")} aria-label="Primary">
      <div className="brand">
        <span className="ic"><Ic n="cap" s={22} /></span>
        <div className="brandText"><b>{schoolName}</b><span>Attendance Manager</span></div>
        {drawer && (
          <button type="button" className="iconbtn drawerClose" aria-label="Close menu" onClick={onClose}>
            <Ic n="x" s={19} />
          </button>
        )}
      </div>
      {GROUPS.map((g) => {
        const items = g.items.filter((i) => admin || !i.adminOnly);
        if (items.length === 0) return null; /* never render an empty group header */
        return (
          <div key={g.key}>
            <div className="glabel">{t(lang, g.key).toUpperCase()}</div>
            <nav>
              {items.map((i) => (
                <Link key={i.href} href={i.href} data-tip={t(lang, i.key)}
                  title={t(lang, i.key)}
                  className={path === i.href ? "on" : ""}
                  aria-current={path === i.href ? "page" : undefined}
                  onClick={onClose}>
                  <Ic n={i.icon} s={18} />
                  <span className="navLabel">{t(lang, i.key)}</span>
                </Link>
              ))}
            </nav>
          </div>
        );
      })}
      <div className="me">
        <span className="avatar" style={{ width: 38, height: 38, fontSize: 14 }} aria-hidden="true">
          {ini(me.name || me.email)}
        </span>
        <div className="meText" title={me.email}>
          <b>{admin ? "K1 Admin" : "Teacher"}</b><br />{me.email}
        </div>
        <button type="button" className="iconbtn" aria-label={t(lang, "signOut")}
          title={t(lang, "signOut")} onClick={onLogout}>
          <Ic n="out" s={17} />
        </button>
      </div>
    </aside>
  );
}
