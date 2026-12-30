"use client";
import { useState } from "react";
import { useApp } from "../AppContext";
import Ic from "../Icons";
import { Avatar, Empty, SearchBar, Stat } from "../ui";
import { csvCell, downloadCSV, fmtDateTime } from "../utils";

const TABS = ["All", "Attendance", "Logins", "Admin"];

export default function AuditView() {
  const { data, admin, q, setQ } = useApp();
  const [tab, setTab] = useState("All");

  if (!admin) {
    return (
      <>
        <div className="head anim"><div className="headText"><h1>Audit Log</h1></div></div>
        <Empty ic="list" text="Admin only." />
      </>
    );
  }
  const audit = data.audit;
  const list = audit.filter((a) =>
    (tab === "All" ||
      (tab === "Attendance" && a.action.includes("attendance")) ||
      (tab === "Logins" && a.action.includes("login")) ||
      (tab === "Admin" && /user|settings|password|backup|student|announcement/.test(a.action))) &&
    (a.actor + a.action + (a.detail || "")).toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <div className="head anim">
        <div className="headText">
          <h1>Audit Log{" "}
            <span className="pill present" style={{ verticalAlign: "middle" }}>
              <span className="sdot" />Live Activity Feed
            </span>
          </h1>
          <p className="sub">Chronological security &amp; administrative activity trail</p>
        </div>
        <div className="headActions">
          <button type="button" className="btn btn-ghost" disabled={audit.length === 0}
            onClick={() => downloadCSV("audit-log.csv",
              "time,actor,action,detail\n" +
              audit.map((a) => [a.createdAt, a.actor, a.action, a.detail || ""]
                .map(csvCell).join(",")).join("\n"))}>
            <Ic n="down" s={15} />Export CSV
          </button>
        </div>
      </div>
      <div className="grid">
        <Stat lab="Total Logged Events" val={audit.length} small="Recent 200 shown"
          ic="trend" bg="var(--badge-green)" fg="#15803d" col="#10b981" />
        <Stat lab="Attendance Edits"
          val={audit.filter((a) => a.action.includes("attendance")).length}
          small="Attendance actions"
          ic="cal" bg="var(--badge-blue)" fg="#0284c7" col="#0284c7" cls="d1" />
        <Stat lab="Login Events" val={audit.filter((a) => a.action.includes("login")).length}
          small="Sign-ins"
          ic="out" bg="var(--badge-purple)" fg="#9333ea" col="#9333ea" cls="d2" />
        <Stat lab="Admin Changes"
          val={audit.filter((a) => /user|settings|password|backup/.test(a.action)).length}
          small="System updates"
          ic="users" bg="var(--badge-amber)" fg="#d97706" col="#f59e0b" cls="d3" />
      </div>
      <div className="belowLgSearch">
        <SearchBar value={q} onChange={setQ} label="Search audit log"
          placeholder="Search events, actors, targets…" />
      </div>
      <div className="chips" role="group" aria-label="Filter audit events">
        {TABS.map((x) => (
          <button key={x} type="button" className={"chipbtn" + (tab === x ? " on" : "")}
            aria-pressed={tab === x} onClick={() => setTab(x)}>{x}</button>
        ))}
      </div>
      {list.length === 0
        ? <Empty ic="list" text="No audit events here yet." />
        : <>
          <div className="card flush anim hidePhone">
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Timestamp</th><th>Actor</th><th>Event Type</th>
                  <th>Details</th><th>Status</th>
                </tr></thead>
                <tbody>
                  {list.map((a) => (
                    <tr key={a._id}>
                      <td className="muted mono" style={{ fontSize: 12.5, whiteSpace: "nowrap" }}>
                        {fmtDateTime(a.createdAt)}
                      </td>
                      <td><div className="row">
                        <Avatar n={a.actor} s={32} /><b style={{ fontSize: 13 }}>{a.actor}</b>
                      </div></td>
                      <td>
                        <span className="pill blue mono" style={{ fontSize: 11 }}>
                          {a.action.toUpperCase()}
                        </span>
                      </td>
                      <td>{a.detail || "—"}</td>
                      <td>
                        <span className="pill present"><Ic n="check" s={12} />Success</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="muted tableFoot">Showing {list.length} logs</div>
          </div>
          <div className="onlyPhone">
            {list.map((a) => (
              <div key={a._id} className="mcard anim">
                <div className="row">
                  <span className="pill blue mono" style={{ fontSize: 11 }}>
                    {a.action.toUpperCase()}
                  </span>
                  <span style={{ flex: 1 }} />
                  <span className="muted mono" style={{ fontSize: 12 }}>
                    {fmtDateTime(a.createdAt)}
                  </span>
                </div>
                <div className="row" style={{ marginTop: 10 }}>
                  <Avatar n={a.actor} s={28} /><b style={{ fontSize: 13.5 }}>{a.actor}</b>
                </div>
                {a.detail && <div style={{ marginTop: 7, fontSize: 14 }}>{a.detail}</div>}
                <div style={{ marginTop: 8 }}>
                  <span className="pill present"><Ic n="check" s={12} />Success</span>
                </div>
              </div>
            ))}
          </div>
        </>}
    </>
  );
}
