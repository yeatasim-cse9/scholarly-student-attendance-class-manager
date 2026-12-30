"use client";
import { useCallback, useEffect, useState } from "react";
import { useApp } from "../AppContext";
import Ic from "../Icons";
import { Empty, Stat } from "../ui";
import { fmtDateTime, fmtTime, plural } from "../utils";
import type { Health } from "../types";

export default function SystemView() {
  const { data, admin } = useApp();
  const [health, setHealth] = useState<Health | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const r = await fetch("/api/health");
      setHealth(await r.json());
    } catch {
      setHealth({ status: "error", db: "unreachable" });
    } finally {
      setRefreshing(false);
    }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  if (!admin) {
    return (
      <>
        <div className="head anim"><div className="headText"><h1>System</h1></div></div>
        <Empty ic="monitor" text="Admin only." />
      </>
    );
  }
  const slow = health?.responseMs != null && health.responseMs > 1000;
  const statusPill = !health
    ? <span className="pill unmarked" style={{ fontSize: 13, padding: "7px 14px" }}>Checking…</span>
    : health.status !== "ok"
      ? <span className="pill absent" style={{ fontSize: 13, padding: "7px 14px" }}>
          <span className="sdot" />System error
        </span>
      : slow
        ? <span className="pill late" style={{ fontSize: 13, padding: "7px 14px" }}>
            <Ic n="alert" s={13} />Degraded / Slow ({health.responseMs}ms)
          </span>
        : <span className="pill present" style={{ fontSize: 13, padding: "7px 14px" }}>
            <span className="sdot" />All systems operational
          </span>;

  return (
    <>
      <div className="head anim">
        <div className="headText">
          <h1>
            <span className="hidePhone">System Health &amp; Diagnostics</span>
            <span className="inlinePhone">System Health</span>
          </h1>
          <p className="sub">Real-time infrastructure, MongoDB Atlas metrics, and API cluster status</p>
        </div>
        <div className="headActions">
          {statusPill}
          <button type="button" className="btn" onClick={refresh} disabled={refreshing}>
            <Ic n="refresh" s={15} />{refreshing ? "Refreshing…" : "Refresh Diagnostics"}
          </button>
        </div>
      </div>
      <div className="grid3">
        <Stat lab="API Response"
          val={health?.responseMs != null ? health.responseMs + "ms" : "—"}
          small={slow ? "Slow — over 1000ms" : "Health endpoint latency"}
          ic="trend" bg="var(--badge-green)" fg="#15803d" col="#10b981" />
        <Stat lab="Database" val={health?.db || "—"} small="MongoDB Atlas"
          ic="db" bg="var(--badge-blue)" fg="#0284c7" col="#0284c7" cls="d1" />
        <Stat lab="Uptime"
          val={health?.uptimeSec != null ? Math.floor(health.uptimeSec / 60) + " min" : "—"}
          small="Server process uptime"
          ic="clock" bg="var(--badge-purple)" fg="#9333ea" col="#9333ea" cls="d2" />
      </div>
      <div className="grid3">
        <div className="card anim">
          <h2>Database &amp; API Connection</h2>
          <p style={{ marginTop: 12 }}>
            <span className={"pill " + (health?.db === "connected" ? "present" : "absent")}>
              <span className="sdot" />{health?.db || "checking"}
            </span>
          </p>
          <p className="muted" style={{ lineHeight: 1.7 }}>
            Endpoint <code className="mono">/api/health</code><br />
            Version {health?.version || "—"}<br />
            Last checked {health?.time ? fmtTime(health.time) : "—"}
          </p>
        </div>
        <div className="card anim d1">
          <h2>Active Collections &amp; Storage</h2>
          {([
            ["Students", health?.counts?.students],
            ["Attendance Logs", health?.counts?.attendance],
            ["Users & Staff", health?.counts?.users],
          ] as [string, number | undefined][]).map(([k, v]) => (
            <div key={k} style={{ margin: "14px 0" }}>
              <div className="row">
                <span className="grow" style={{ fontSize: 14 }}>{k}</span>
                <b>{v == null ? "—" : plural(v, "record")}</b>
              </div>
              <div className="bar" style={{ marginTop: 7 }}>
                <i style={{ width: Math.min(100, v || 0) + "%" }} />
              </div>
            </div>
          ))}
        </div>
        <div className="card anim d2">
          <h2>Runtime Environment &amp; Health</h2>
          <p className="muted" style={{ lineHeight: 1.8, marginTop: 10 }}>
            Next.js App Router on Vercel<br />
            MongoDB Atlas free tier<br />
            Errors logged: <b style={{ color: "var(--ink)" }}>{data.errors.length}</b>
          </p>
        </div>
      </div>
      <div className="card anim">
        <h2>Live System Activity &amp; Health Log</h2>
        {data.errors.length === 0
          ? <p className="muted" style={{ marginTop: 12 }}>No errors logged. System healthy.</p>
          : data.errors.map((e) => (
            <div key={e._id} className="row"
              style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
              <span className="pill absent">Error</span>
              <span className="muted mono" style={{ fontSize: 12.5 }}>{fmtDateTime(e.createdAt)}</span>
              <span className="grow">{e.where}: {e.message}</span>
            </div>
          ))}
      </div>
    </>
  );
}
