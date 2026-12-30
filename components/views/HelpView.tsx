"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "../AppContext";
import Ic from "../Icons";
import { Empty, SearchBar } from "../ui";

const FAQS: [string, string, string][] = [
  ["How do I take daily attendance?",
    "Go to Attendance, select today's date, and tap Present, Late, or Absent next to each student. Future dates and holidays are blocked automatically.",
    "Quick Guide"],
  ["Can I export monthly attendance?",
    "Visit Reports, set a date range if needed, and click Export CSV to download session logs.",
    "CSV"],
  ["How do I switch to Dark Mode?",
    "Tap the moon icon in the top bar. Your choice is remembered on this device.",
    "Theme"],
  ["Where is my data saved?",
    "All data is stored in MongoDB Atlas — safe even if browser data is cleared. Nothing is kept only in the browser.",
    "Database"],
  ["How do I add many students at once?",
    "On the Students page, use Import CSV with columns: name, roll, className, guardianPhone.",
    "Import"],
  ["Need technical assistance?",
    "Contact administration or view System Diagnostics for live health status.",
    "Support"],
];

export default function HelpView() {
  const { admin, schoolName } = useApp();
  const [faqQ, setFaqQ] = useState("");
  const faqs = FAQS.filter(([t, b]) =>
    (t + b).toLowerCase().includes(faqQ.toLowerCase()));
  return (
    <>
      <div className="head anim">
        <div className="headText">
          <h1>Help &amp; Support</h1>
          <p className="sub">Quick answers, guides, and support resources for {schoolName}</p>
        </div>
      </div>
      <div className="gridA">
        <div className="card anim" style={{ marginTop: 0 }}>
          <h2>Quick Guide</h2>
          <div className="muted" style={{ lineHeight: 1.9, marginTop: 12 }}>
            <b style={{ color: "var(--ink)" }}>Students</b> — add students one by one or import a CSV.<br />
            <b style={{ color: "var(--ink)" }}>Attendance</b> — pick today or a past date and mark
            present / late / absent; future dates and holidays are blocked.<br />
            <b style={{ color: "var(--ink)" }}>Reports</b> — percentages, class breakdown, and CSV export.<br />
            <b style={{ color: "var(--ink)" }}>Data</b> — everything lives in MongoDB Atlas, not the
            browser, so clearing browser data never loses records.
          </div>
          <div className="row" style={{ marginTop: 16 }}>
            <Link href="/attendance" className="btn btn-ghost btn-sm">
              <Ic n="cal" s={15} />Take Attendance
            </Link>
            <Link href="/students" className="btn btn-ghost btn-sm">
              <Ic n="users" s={15} />Students
            </Link>
            <Link href="/settings" className="btn btn-ghost btn-sm">
              <Ic n="gear" s={15} />Settings
            </Link>
          </div>
        </div>
        <div className="card anim d1" style={{ marginTop: 0 }}>
          <h2>Frequently Asked Questions</h2>
          <div style={{ marginTop: 14 }}>
            <SearchBar value={faqQ} onChange={setFaqQ} label="Search FAQs"
              placeholder="Search FAQs…" />
          </div>
          <div style={{ marginTop: 6 }}>
            {faqs.length === 0
              ? <Empty bare ic="search" text="No matching questions" desc="Try a different search term." />
              : faqs.map(([title, body, tag]) => (
                <details key={title}>
                  <summary>{title}
                    <span className="pill present">{tag}</span>
                    <span className="chev"><Ic n="chev" s={16} /></span>
                  </summary>
                  <p className="muted" style={{ lineHeight: 1.65 }}>{body}</p>
                </details>
              ))}
          </div>
          <div className="row" style={{
            background: "var(--mint)", borderRadius: 12, padding: 15, marginTop: 14,
          }}>
            <div className="grow">
              <b>Still need assistance?</b>
              <div className="muted">
                <span className="dot" /> System Status: Fully Operational
              </div>
            </div>
            <Link href={admin ? "/system" : "/settings"} className="btn btn-ghost btn-sm">
              {admin ? "System Diagnostics" : "Contact Support"}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
