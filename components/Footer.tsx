"use client";
import Link from "next/link";
import { t } from "./utils";
import type { Lang } from "./types";

export const VERSION = "8.0.0";

export default function Footer({ admin, lang, schoolName }: {
  admin: boolean; lang: Lang; schoolName: string;
}) {
  return (
    <footer className="footer">
      <span><b style={{ color: "var(--ink2)" }}>{schoolName}</b> · Scholarly v{VERSION}</span>
      <span><span className="dot" aria-hidden="true" /> Operational</span>
      <span className="sp" />
      <nav aria-label="Footer">
        <Link href="/help">{t(lang, "help")}</Link>
        <Link href="/settings">{t(lang, "settings")}</Link>
        {admin && <Link href="/system">{t(lang, "system")}</Link>}
      </nav>
      <span>© {new Date().getFullYear()} Scholarly. All rights reserved.</span>
    </footer>
  );
}
