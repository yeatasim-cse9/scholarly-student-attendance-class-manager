"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Ctx, type ConfirmOpts, type PostOpts } from "./AppContext";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import MobileNav from "./MobileNav";
import Skeleton from "./Skeleton";
import Toasts, { type ToastItem } from "./Toast";
import { ConfirmModal } from "./Modal";
import LoginView from "./views/LoginView";
import type { AppData, Lang } from "./types";

export default function ScholarlyApp({ children }: { children: ReactNode }) {
  const path = usePathname() || "/";
  const [data, setData] = useState<AppData | null>(null);
  const [login, setLogin] = useState(false);
  const [dark, setDark] = useState(false);
  const [lang, setLangState] = useState<Lang>("en");
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [q, setQ] = useState("");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<
    (ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const toastId = useRef(0);

  /* restore persisted prefs (theme attr is pre-set by the layout script) */
  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
    const l = localStorage.getItem("scholarly-lang");
    if (l === "bn" || l === "en") setLangState(l);
    setCollapsed(localStorage.getItem("scholarly-sidebar-collapsed") === "1");
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem("scholarly-lang", l);
  }, []);
  const toggleDark = useCallback(() => {
    setDark((d) => {
      const next = !d;
      document.documentElement.dataset.theme = next ? "dark" : "light";
      localStorage.setItem("scholarly-theme", next ? "dark" : "light");
      return next;
    });
  }, []);
  const toggleCollapse = useCallback(() => {
    setCollapsed((c) => {
      localStorage.setItem("scholarly-sidebar-collapsed", c ? "0" : "1");
      return !c;
    });
  }, []);

  const toast = useCallback((kind: "success" | "error", text: string) => {
    const id = ++toastId.current;
    setToasts((ts) => [...ts.slice(-3), { id, kind, text }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 4200);
  }, []);

  const load = useCallback(async () => {
    /* remember-me off + new browser session => sign out first */
    if (localStorage.getItem("scholarly-no-remember") === "1" &&
        !sessionStorage.getItem("scholarly-session")) {
      await fetch("/api/logout", { method: "POST" }).catch(() => {});
      localStorage.removeItem("scholarly-no-remember");
      setData(null);
      setLogin(true);
      return;
    }
    const r = await fetch("/api/data");
    if (r.status === 401) { setData(null); setLogin(true); return; }
    if (!r.ok) { toast("error", "Could not load data — please refresh."); return; }
    setLogin(false);
    setData(await r.json());
  }, [toast]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { setDrawer(false); setQ(""); }, [path]);

  /* drawer: Escape close + body scroll lock */
  useEffect(() => {
    if (!drawer) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawer(false); };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [drawer]);

  const post = useCallback(async (body: Record<string, unknown>, opts: PostOpts = {}) => {
    try {
      const r = await fetch("/api/data", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { toast("error", j.error || "Something went wrong"); return false; }
      if (opts.success) toast("success", opts.success);
      if (opts.reload !== false) await load();
      return true;
    } catch {
      toast("error", "Network error — please try again.");
      return false;
    }
  }, [load, toast]);

  const confirm = useCallback((opts: ConfirmOpts) =>
    new Promise<boolean>((resolve) => setConfirmState({ ...opts, resolve })), []);

  const logout = useCallback(async () => {
    await fetch("/api/logout", { method: "POST" }).catch(() => {});
    localStorage.removeItem("scholarly-no-remember");
    sessionStorage.removeItem("scholarly-session");
    setData(null);
    setLogin(true);
  }, []);

  const confirmEl = confirmState && (
    <ConfirmModal title={confirmState.title} body={confirmState.body}
      confirmLabel={confirmState.confirmLabel} danger={confirmState.danger} busy={confirmBusy}
      onCancel={() => { confirmState.resolve(false); setConfirmState(null); }}
      onConfirm={async () => {
        setConfirmBusy(true);
        confirmState.resolve(true);
        setConfirmState(null);
        setConfirmBusy(false);
      }} />
  );

  if (!data && login) {
    return (
      <>
        <LoginView lang={lang} setLang={setLang} onSuccess={load} />
        <Toasts items={toasts} />
      </>
    );
  }

  if (!data) {
    /* in-shell skeleton while the first data load runs */
    return (
      <div className="shell">
        <div className="maincol">
          <header className="topbar"><div className="topbar-inner">
            <span className="mtop" style={{ display: "flex" }}>
              <b>K1 Academy</b><span className="pill">Scholarly</span>
            </span>
          </div></header>
          <main><div className="wrap"><Skeleton /></div></main>
        </div>
        <Toasts items={toasts} />
      </div>
    );
  }

  const admin = data.me.role === "admin";
  const schoolName = data.settings.schoolName && data.settings.schoolName !== "Scholarly"
    ? data.settings.schoolName : "K1 Academy";
  const highPri = data.announcements.filter((a) => a.pinned).length;

  return (
    <Ctx.Provider value={{
      data, admin, lang, setLang, dark, toggleDark, q, setQ,
      post, reload: load, toast, confirm, logout, schoolName,
    }}>
      <div className={"shell" + (collapsed ? " collapsed" : "")}>
        <Sidebar me={data.me} admin={admin} lang={lang} path={path}
          schoolName={schoolName} onLogout={logout} />
        {drawer && (
          <div className="drawerWrap">
            <div className="drawerBackdrop" onClick={() => setDrawer(false)} />
            <Sidebar me={data.me} admin={admin} lang={lang} path={path} drawer
              schoolName={schoolName} onClose={() => setDrawer(false)} onLogout={logout} />
          </div>
        )}
        <div className="maincol">
          <Header path={path} lang={lang} dark={dark} onToggleDark={toggleDark}
            q={q} setQ={setQ} highPri={highPri} collapsed={collapsed}
            onToggleCollapse={toggleCollapse} onOpenDrawer={() => setDrawer(true)}
            schoolName={schoolName} />
          <main>
            <div className="wrap">
              {children}
              <Footer admin={admin} lang={lang} schoolName={schoolName} />
            </div>
          </main>
        </div>
        <MobileNav path={path} admin={admin} lang={lang} me={data.me} onLogout={logout} />
        <Toasts items={toasts} />
        {confirmEl}
      </div>
    </Ctx.Provider>
  );
}
