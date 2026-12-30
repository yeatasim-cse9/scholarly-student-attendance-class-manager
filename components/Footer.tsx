"use client";
import Link from "next/link";
import { t } from "./utils";
import type { Lang } from "./types";

export const VERSION = "9.0.0";

export default function Footer({ admin, lang, schoolName }: {
  admin: boolean; lang: Lang; schoolName: string;
}) {
  return (
    <footer className="footer">
      <div className="footer-left">
        <span className="footer-school">{schoolName}</span>
        <span className="footer-sep" aria-hidden="true">·</span>
        <span>© {new Date().getFullYear()} Scholarly</span>
        <span className="footer-version">v{VERSION}</span>
      </div>
      <div className="footer-right">
        <nav aria-label="Footer">
          <Link href="/help">{t(lang, "help")}</Link>
          <Link href="/settings">{t(lang, "settings")}</Link>
          {admin && <Link href="/system">{t(lang, "system")}</Link>}
        </nav>
        <span className="footer-status">
          <span className="dot" aria-hidden="true" />
          Operational
        </span>
      </div>
    </footer>
  );
}
