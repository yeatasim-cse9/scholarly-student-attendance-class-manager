"use client";
import { useState } from "react";
import Ic from "../Icons";
import { t } from "../utils";
import type { Lang } from "../types";

export default function LoginView({ lang, setLang, onSuccess }: {
  lang: Lang; setLang: (l: Lang) => void; onSuccess: () => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const r = await fetch("/api/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (r.ok) {
        /* Remember-me wiring: without it, the next browser session auto-signs-out. */
        if (remember) {
          localStorage.removeItem("scholarly-no-remember");
        } else {
          localStorage.setItem("scholarly-no-remember", "1");
          sessionStorage.setItem("scholarly-session", "1");
        }
        setErr("");
        await onSuccess();
      } else {
        setErr((await r.json()).error || "Login failed");
      }
    } catch {
      setErr("Network error — please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="loginWrap">
      <div className="ltop">
        <span className="lchip"><span className="dot" />SCHOLARLY</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
          <span className="langToggle" role="group" aria-label="Language">
            <button type="button" className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
            <span aria-hidden="true">|</span>
            <button type="button" className={lang === "bn" ? "on" : ""} onClick={() => setLang("bn")}>বাংলা</button>
          </span>
          <span><span className="dot" /> {t(lang, "operational")}</span>
        </span>
      </div>
      <div className="lmid">
        <div className="login anim">
          <div className="badge"><Ic n="cap" s={40} w={1.5} /></div>
          <h1>K1 Academy</h1>
          <span className="tag">SCHOLARLY ATTENDANCE PORTAL</span>
          <h2>{t(lang, "teacherSignIn")}</h2>
          <p className="sub">{t(lang, "loginSub")}</p>
          {err && <p role="alert" className="err">{err}</p>}
          <form onSubmit={submit}>
            <label>{t(lang, "email")}
              <span className="field"><Ic n="mail" s={17} />
                <input required type="email" placeholder="teacher@k1academy.edu" autoComplete="email"
                  value={email} onChange={(e) => setEmail(e.target.value)} />
              </span>
            </label>
            <label>
              <span className="row" style={{ justifyContent: "space-between" }}>
                {t(lang, "password")}
                <button type="button" className="forgot" onClick={() => setForgot(!forgot)}>
                  {t(lang, "forgot")}
                </button>
              </span>
              <span className="field"><Ic n="lock" s={17} />
                <input required type={showPw ? "text" : "password"} placeholder="••••••••••"
                  autoComplete="current-password" style={{ paddingRight: 44 }}
                  value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className="eye"
                  aria-label={showPw ? "Hide password" : "Show password"}
                  onClick={() => setShowPw(!showPw)}>
                  <Ic n={showPw ? "eyeOff" : "eye"} s={18} />
                </button>
              </span>
            </label>
            {forgot && (
              <p className="muted" style={{ margin: "-6px 0 12px" }}>
                {lang === "bn"
                  ? "পাসওয়ার্ড রিসেটের জন্য Admin-এর সাথে যোগাযোগ করুন।"
                  : "Please contact the admin to reset your password."}
              </p>
            )}
            <div style={{ margin: "2px 0 16px" }}>
              <label className="check">
                <input type="checkbox" checked={remember}
                  onChange={(e) => setRemember(e.target.checked)} />
                {t(lang, "remember")}
              </label>
            </div>
            <button type="submit" className="btn go" disabled={busy}>
              {busy ? "Signing in…" : t(lang, "loginBtn")}<Ic n="chev" s={18} />
            </button>
          </form>
          <p className="muted" style={{ marginTop: 20, borderTop: "1px solid #e6efec", paddingTop: 16 }}>
            {t(lang, "academicYear")} &nbsp;•&nbsp; K1 Academy &nbsp;•&nbsp; {t(lang, "welcome")}
          </p>
        </div>
      </div>
      <div className="lfoot">
        © {new Date().getFullYear()} Scholarly. All rights reserved. Secure SSL Encryption
      </div>
    </div>
  );
}
