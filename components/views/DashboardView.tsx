"use client";
import Link from "next/link";
import { useApp } from "../AppContext";
import Ic from "../Icons";
import { Stat } from "../ui";
import { fmtDate, localISO, pct } from "../utils";

export default function DashboardView() {
  const { data, schoolName } = useApp();
  const rec = data.attendance;
  const present = rec.filter((r) => r.status === "present").length;
  const late = rec.filter((r) => r.status === "late").length;
  const highPri = data.announcements.filter((a) => a.pinned).length;

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const iso = localISO(d);
    const r = rec.filter((x) => x.date === iso);
    return {
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      p: r.length ? (r.filter((x) => x.status !== "absent").length / r.length) * 100 : null,
    };
  });
  const y = (p: number | null) => (p == null ? 148 : 168 - p * 1.42);
  const pts = days.map((d, i) => `${46 + i * 84},${y(d.p)}`).join(" ");

  const welcome = (
    <div className="card welcome anim">
      <span className="pill present">{schoolName} · স্বাগতম</span>
      <h2 style={{ marginTop: 12, fontSize: 18, lineHeight: 1.35 }}>
        স্বাগতম {schoolName}-তে — Scholarly ক্লাস ও উপস্থিতি ব্যবস্থাপনা
      </h2>
      <p className="muted" style={{ lineHeight: 1.6 }}>
        Welcome to {schoolName} — Scholarly Class &amp; Attendance Manager. Manage daily
        attendance, student rosters, announcements, and reports seamlessly.
      </p>
      <div className="row" style={{ marginTop: 14 }}>
        <Link href="/attendance" className="btn btn-ghost btn-sm"><Ic n="cal" s={15} />Take Attendance</Link>
        <Link href="/reports" className="btn btn-ghost btn-sm"><Ic n="chart" s={15} />View Reports</Link>
      </div>
    </div>
  );

  const trend = (
    <div className="card anim d1">
      <div className="row">
        <div className="grow">
          <h2>7-Day Attendance Trend</h2>
          <p className="sub">Average daily attendance percentage (last 7 days)</p>
        </div>
        <Link href="/reports" className="btn btn-ghost btn-sm hidePhone">
          <Ic n="down" s={15} />Export Report
        </Link>
      </div>
      {rec.length === 0 ? (
        <div className="empty">
          <div className="big"><Ic n="trend" s={42} w={1.4} /></div>
          The trend chart will appear once attendance is recorded.
          <div><Link href="/attendance" className="btn">Take Attendance</Link></div>
        </div>
      ) : (
        <svg viewBox="0 0 600 212" style={{ width: "100%", marginTop: 8 }}
          role="img" aria-label="7 day attendance trend">
          <defs>
            <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--chart-line)" stopOpacity=".32" />
              <stop offset="1" stopColor="var(--chart-line)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[36, 76, 116, 156].map((yy) => (
            <line key={yy} x1="40" x2="560" y1={yy} y2={yy}
              stroke="var(--chart-grid)" strokeDasharray="4 5" />
          ))}
          <polygon points={`46,186 ${pts} 550,186`} fill="url(#ag)" />
          <polyline points={pts} fill="none" stroke="var(--chart-line)" strokeWidth="3"
            strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1400"
            style={{ animation: "draw 1.4s ease both" }} />
          {days.map((d, i) => (
            <g key={i}>
              <circle cx={46 + i * 84} cy={y(d.p)} r="5"
                fill="var(--chart-dot)" stroke="var(--chart-line)" strokeWidth="3" />
              <text x={46 + i * 84} y="204" textAnchor="middle" fontSize="12"
                fill="var(--chart-label)">{d.label}</text>
              <text x={46 + i * 84} y={y(d.p) - 14} textAnchor="middle" fontSize="12"
                fontWeight="700" fill="var(--chart-value)">
                {d.p == null ? "—" : Math.round(d.p) + "%"}
              </text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );

  return (
    <>
      <div className="head anim onlyLg">
        <div className="headText">
          <h1>Dashboard</h1>
          <p className="sub">{schoolName} daily overview and quick attendance actions</p>
        </div>
        <div className="headActions">
          <Link href="/students#add-student" className="btn btn-ghost"><Ic n="plus" s={16} />Add Student</Link>
          <Link href="/attendance" className="btn"><Ic n="cal" s={16} />Mark Attendance</Link>
        </div>
      </div>
      <div className="onlyBelowLg" style={{ marginTop: 16 }}>{welcome}</div>
      <div className="grid" style={{ marginTop: 16 }}>
        <Stat lab="Total Students" val={data.students.length} small="Active enrolled roster"
          ic="users" bg="var(--badge-green)" fg="#15803d" col="#10b981" />
        <Stat lab="Attendance Records" val={rec.length} small="Logged term total"
          ic="cal" bg="var(--badge-blue)" fg="#0284c7" col="#0284c7" cls="d1" />
        <Stat lab="Average Attendance" val={pct(present + late, rec.length)}
          small={rec.length ? "Across all records" : "No records yet"}
          ic="trend" bg="var(--badge-purple)" fg="#9333ea" col="#9333ea" cls="d2" />
        <Stat lab="Announcements" val={data.announcements.length}
          small={highPri
            ? <span className="pill late" style={{ fontSize: 11 }}>{highPri} High Priority</span>
            : "Published notices"}
          ic="mega" bg="var(--badge-amber)" fg="#d97706" col="#f59e0b" cls="d3" />
      </div>
      <div className="grid2" style={{ marginTop: 16 }}>
        <div className="col">{trend}</div>
        <div className="col">
          <div className="onlyLg">{welcome}</div>
          <div className="card anim d2">
            <div className="row">
              <h2 className="grow">Recent Announcements</h2>
              <Link href="/announcements"
                style={{ color: "var(--greenD)", fontWeight: 600, fontSize: 13 }}>View all</Link>
            </div>
            {data.announcements.length === 0
              ? <p className="muted" style={{ marginTop: 12 }}>No announcements yet.</p>
              : data.announcements.slice(0, 3).map((a) => (
                <div key={a._id} style={{ padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                  <div className="row" style={{ alignItems: "flex-start" }}>
                    <b style={{ fontSize: 14, flex: 1, minWidth: 0 }}>{a.title}</b>
                    {a.pinned && <span className="pill absent">Priority High</span>}
                    <span className="muted" style={{ fontSize: 12 }}>{fmtDate(a.createdAt)}</span>
                  </div>
                  {a.body && (
                    <div className="muted" style={{
                      marginTop: 3, display: "-webkit-box", WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical", overflow: "hidden",
                    }}>{a.body}</div>
                  )}
                </div>
              ))}
          </div>
        </div>
      </div>
    </>
  );
}
