"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Ic from "./Icons";
import { NAV } from "./nav";
import { Avatar } from "./ui";
import { t } from "./utils";
import type { Lang, Me } from "./types";

const TABS = [
  { href: "/", icon: "home", key: "home" },
  { href: "/students", icon: "users", key: "students" },
  { href: "/attendance", icon: "cal", key: "attend" },
  { href: "/announcements", icon: "mega", key: "notices" },
];
const MORE_PATHS = ["/reports", "/users", "/audit", "/system", "/settings", "/help"];

export default function MobileNav({ path, admin, lang, me, onLogout }: {
  path: string; admin: boolean; lang: Lang; me: Me; onLogout: () => void;
}) {
  const [more, setMore] = useState(false);
  useEffect(() => { setMore(false); }, [path]);
  useEffect(() => {
    if (!more) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMore(false); };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [more]);
  const moreItems = NAV.filter(
    (i) => MORE_PATHS.includes(i.href) && (admin || !i.adminOnly));
  return (
    <>
      <nav className="bottomnav" aria-label="Mobile">
        {TABS.map((x) => (
          <Link key={x.href} href={x.href} className={path === x.href ? "on" : ""}
            aria-current={path === x.href ? "page" : undefined}>
            <Ic n={x.icon} s={22} />{t(lang, x.key)}
          </Link>
        ))}
        <button type="button" className={MORE_PATHS.includes(path) ? "on" : ""}
          onClick={() => setMore(true)} aria-label="More pages" aria-haspopup="dialog">
          <span className="moreIc"><Ic n="dots" s={22} /></span>{t(lang, "more")}
        </button>
      </nav>
      {more && (
        <div className="sheetWrap" onClick={() => setMore(false)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label="More pages"
            onClick={(e) => e.stopPropagation()}>
            <div className="grab" />
            <div className="row" style={{ padding: "0 10px 12px" }}>
              <Avatar n={me.name || me.email} s={42} />
              <div className="grow">
                <b>{admin ? "K1 Admin" : "Teacher"}</b>
                <div className="muted" title={me.email}>{me.email}</div>
              </div>
              <button type="button" className="iconbtn" aria-label="Close" onClick={() => setMore(false)}>
                <Ic n="x" s={19} />
              </button>
            </div>
            {moreItems.map((i) => (
              <Link key={i.href} href={i.href}
                style={path === i.href ? { color: "var(--greenD)" } : undefined}
                onClick={() => setMore(false)}>
                <Ic n={i.icon} s={20} />{t(lang, i.key)}
              </Link>
            ))}
            <button type="button" className="link" onClick={() => { setMore(false); onLogout(); }}>
              <Ic n="out" s={20} />{t(lang, "signOut")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
