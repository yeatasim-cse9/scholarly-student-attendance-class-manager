"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "../AppContext";
import Ic from "../Icons";
import { Avatar, Empty, Stat, StatusPill } from "../ui";
import { csvCell, downloadCSV, pct } from "../utils";

export default function ReportsView() {
  const { data, q } = useApp();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [cls, setCls] = useState("All");

  const classes = [...new Set(data.students.map((s) => s.className || "No class"))];
  const classIds = cls === "All"
    ? null
    : new Set(data.students.filter((s) => (s.className || "No class") === cls).map((s) => s._id));
  const rec = data.attendance.filter((r) =>
    (!from || r.date >= from) && (!to || r.date <= to) &&
    (!classIds || classIds.has(r.studentId)));
  const present = rec.filter((r) => r.status === "present").length;
  const late = rec.filter((r) => r.status === "late").length;
  const absent = rec.filter((r) => r.status === "absent").length;
  const ledger = rec.filter((r) => {
    const s = data.students.find((x) => x._id === r.studentId);
    return ((s?.name || "") + (s?.roll || "")).toLowerCase().includes(q.toLowerCase());
  });
  const reasons = Object.entries(
    rec.reduce<Record<string, number>>((m, r) => {
      if (r.reason) m[r.reason] = (m[r.reason] || 0) + 1;
      return m;
    }, {})).sort((a, b) => b[1] - a[1]);

  function exportCSV() {
    downloadCSV("attendance.csv",
      "student,roll,date,status,reason\n" +
      rec.map((r) => {
        const s = data.students.find((x) => x._id === r.studentId);
        return [s?.name || "", s?.roll || "", r.date, r.status, r.reason || ""]
          .map(csvCell).join(",");
      }).join("\n"));
  }

  return (
    <>
      <div className="head anim">
        <div className="headText">
          <h1>
            <span className="hidePhone">Attendance Reports &amp; Analytics</span>
            <span className="inlinePhone">Reports</span>
          </h1>
          <p className="sub">Comprehensive attendance trends, class-wise breakdown &amp; exportable records</p>
        </div>
        <div className="headActions">
          <button type="button" className="btn" onClick={exportCSV} disabled={rec.length === 0}>
            <Ic n="down" s={15} />Export CSV
          </button>
        </div>
      </div>
      <div className="card anim" style={{ padding: "16px 20px" }}>
        <div className="toolbar">
          <label style={{ minWidth: 170 }}>From
            <input type="date" value={from} max={to || undefined}
              onChange={(e) => setFrom(e.target.value)} /></label>
          <label style={{ minWidth: 170 }}>To
            <input type="date" value={to} min={from || undefined}
              onChange={(e) => setTo(e.target.value)} /></label>
          <label style={{ minWidth: 180 }}>Class
            <select value={cls} onChange={(e) => setCls(e.target.value)}>
              <option>All</option>
              {classes.map((c) => <option key={c}>{c}</option>)}
            </select></label>
          {(from || to || cls !== "All") && (
            <button type="button" className="btn btn-ghost"
              onClick={() => { setFrom(""); setTo(""); setCls("All"); }}>
              Clear filters
            </button>
          )}
        </div>
      </div>
      {data.attendance.length === 0
        ? <Empty ic="chart" text="No attendance records yet — take attendance to see reports."
            cta={{ href: "/attendance", label: "Take Attendance" }} />
        : <>
          <div className="grid3">
            <Stat lab="Present Attendance" val={pct(present, rec.length)}
              small={`${present} records present`}
              ic="check" bg="var(--badge-green)" fg="#15803d" col="#10b981" />
            <Stat lab="Late Arrivals" val={pct(late, rec.length)}
              small={`${late} late records`}
              ic="clock" bg="var(--badge-amber)" fg="#d97706" col="#f59e0b" cls="d1" />
            <Stat lab="Absent Rate" val={pct(absent, rec.length)}
              small={`${absent} absent records`}
              ic="alert" bg="var(--badge-red)" fg="#e11d48" col="#f43f5e" cls="d2" />
          </div>
          <div className="card anim">
            <div className="row">
              <div className="grow">
                <h2>Class-Wise Attendance Breakdown</h2>
                <p className="sub">Present rate per class</p>
              </div>
              <span className="pill present"><span className="sdot" />Attendance Rate</span>
            </div>
            {classes.length === 0
              ? <p className="muted" style={{ marginTop: 14 }}>No class data yet.</p>
              : (
                <div style={{
                  display: "flex", alignItems: "flex-end", gap: 20, height: 205,
                  paddingTop: 18, overflowX: "auto",
                }}>
                  {classes.map((c) => {
                    const ids = data.students
                      .filter((s) => (s.className || "No class") === c).map((s) => s._id);
                    const r = rec.filter((x) => ids.includes(x.studentId));
                    const p = r.length
                      ? (r.filter((x) => x.status !== "absent").length / r.length) * 100 : 0;
                    return (
                      <div key={c} style={{ textAlign: "center", minWidth: 66, flex: 1 }}>
                        <b style={{ color: "var(--chart-value)", fontSize: 13 }}>
                          {r.length ? Math.round(p * 10) / 10 + "%" : "—"}
                        </b>
                        <div style={{
                          height: 138, display: "flex", alignItems: "flex-end",
                          justifyContent: "center", borderBottom: "1px solid var(--border)",
                        }}>
                          <div style={{
                            width: 40, height: Math.max(4, p * 1.3),
                            background: "linear-gradient(180deg,#10b981,#059669)",
                            borderRadius: "7px 7px 0 0",
                            transition: "height 1s cubic-bezier(.22,1,.36,1)",
                          }} />
                        </div>
                        <div className="muted" style={{ marginTop: 8 }}>{c}</div>
                      </div>
                    );
                  })}
                </div>
              )}
          </div>
          <div className="card flush anim d1">
            <div className="row" style={{ padding: "14px 14px 4px" }}>
              <h2 className="grow">Attendance Ledger{" "}
                <span className="pill unmarked">{rec.length}</span></h2>
            </div>
            {ledger.length === 0
              ? <p className="muted" style={{ padding: 14 }}>
                  No records in this range.{" "}
                  <Link href="/attendance" style={{ color: "var(--greenD)", fontWeight: 600 }}>
                    Take attendance
                  </Link>{" "}or clear the filters.
                </p>
              : <>
                <div className="table-wrap hidePhone">
                  <table>
                    <thead><tr>
                      <th>Student Name</th><th>Roll / ID</th><th>Class &amp; Batch</th>
                      <th>Date</th><th>Status</th><th>Reason</th>
                    </tr></thead>
                    <tbody>
                      {ledger.slice(0, 25).map((r) => {
                        const s = data.students.find((x) => x._id === r.studentId);
                        return (
                          <tr key={r._id}>
                            <td><div className="row">
                              <Avatar n={s?.name || "?"} s={34} />
                              <b>{s?.name || "Deleted student"}</b></div></td>
                            <td>#{s?.roll || "—"}</td>
                            <td>{s?.className || "—"}</td>
                            <td className="mono" style={{ fontSize: 13 }}>{r.date}</td>
                            <td><StatusPill status={r.status} /></td>
                            <td className="muted">{r.reason || "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="onlyPhone" style={{ padding: "4px 12px 10px" }}>
                  {ledger.slice(0, 25).map((r) => {
                    const s = data.students.find((x) => x._id === r.studentId);
                    return (
                      <div key={r._id} className="row"
                        style={{ padding: "11px 2px", borderBottom: "1px solid var(--border)" }}>
                        <Avatar n={s?.name || "?"} s={40} />
                        <div className="grow">
                          <b>{s?.name || "Deleted student"}</b>
                          <div className="muted">
                            Roll #{s?.roll || "—"}{s?.className ? " · " + s.className : ""}
                          </div>
                        </div>
                        <span className="muted mono" style={{ fontSize: 12 }}>{r.date}</span>
                        <StatusPill status={r.status} />
                      </div>
                    );
                  })}
                </div>
              </>}
          </div>
          <div className="card anim">
            <h2>Top Reasons</h2>
            {reasons.length === 0
              ? <p className="muted" style={{ marginTop: 10 }}>No reasons recorded.</p>
              : reasons.map(([k, v]) => (
                <div key={k} className="row"
                  style={{ padding: "9px 0", borderBottom: "1px solid var(--border)" }}>
                  <span className="grow">{k}</span><b>{v}</b>
                </div>
              ))}
          </div>
        </>}
    </>
  );
}
