"use client";
import { useState } from "react";
import { useApp } from "../AppContext";
import Ic from "../Icons";
import Modal from "../Modal";
import { Avatar, Empty, SearchBar, StatusPill } from "../ui";
import { localISO } from "../utils";
import type { Student } from "../types";

const STATUSES = ["present", "late", "absent"] as const;
type Status = (typeof STATUSES)[number];
const REASONS = ["Sick", "Family", "Traffic", "Other"];

export default function AttendanceView() {
  const { data, q, setQ, post, reload, toast } = useApp();
  const [date, setDate] = useState(localISO());
  const [markingAll, setMarkingAll] = useState(false);
  const [reasonFor, setReasonFor] = useState<{ student: Student; status: Status } | null>(null);
  const [reasonChip, setReasonChip] = useState("");
  const [reasonText, setReasonText] = useState("");
  const [savingReason, setSavingReason] = useState(false);

  const rec = data.attendance;
  const students = data.students.filter((s) =>
    (s.name + s.roll + (s.className || "") + (s.guardianPhone || ""))
      .toLowerCase().includes(q.toLowerCase()));
  const count = (st: Status) => rec.filter((r) => r.date === date && r.status === st).length;

  async function mark(student: Student, status: Status) {
    if (status === "present") {
      await post({ type: "attendance", studentId: student._id, date, status, reason: "" });
    } else {
      setReasonChip("");
      setReasonText("");
      setReasonFor({ student, status });
    }
  }
  async function saveReason() {
    if (!reasonFor || savingReason) return;
    setSavingReason(true);
    const reason = reasonText.trim() || reasonChip;
    const ok = await post({
      type: "attendance", studentId: reasonFor.student._id, date,
      status: reasonFor.status, reason,
    });
    setSavingReason(false);
    if (ok) setReasonFor(null);
  }
  async function markAll() {
    if (markingAll || data.students.length === 0) return;
    setMarkingAll(true);
    let failed = 0;
    for (const s of data.students) {
      const ok = await post(
        { type: "attendance", studentId: s._id, date, status: "present", reason: "" },
        { reload: false });
      if (!ok) failed++;
    }
    await reload(); /* one refresh for the whole batch */
    setMarkingAll(false);
    if (!failed) toast("success", "All students marked present");
  }

  const seg = (s: Student, full: boolean) => {
    const r = rec.find((x) => x.studentId === s._id && x.date === date);
    return (
      <span className={"seg" + (full ? " full" : "")} role="group"
        aria-label={"Attendance for " + s.name}>
        {STATUSES.map((st) => (
          <button key={st} type="button"
            className={r?.status === st ? "sel-" + st : ""}
            aria-pressed={r?.status === st}
            aria-label={st + " " + s.name}
            onClick={() => mark(s, st)}>
            {st === "present" && <Ic n="check" s={14} />}
            {st === "late" && <Ic n="clock" s={14} />}
            {st === "absent" && <Ic n="x" s={14} />}
            {st[0].toUpperCase() + st.slice(1)}
          </button>
        ))}
      </span>
    );
  };

  return (
    <>
      <div className="head anim">
        <div className="headText">
          <h1>
            <span className="hidePhone">Class Roll Call</span>
            <span className="inlinePhone">Attendance</span>{" "}
            <span className="pill present" style={{ verticalAlign: "middle" }}>
              <span className="sdot" />Recording live
            </span>
          </h1>
          <p className="sub">Daily attendance — mark present, late, or absent</p>
        </div>
        <div className="headActions">
          <button type="button" className="btn" onClick={markAll}
            disabled={markingAll || data.students.length === 0}>
            <Ic n="check" s={16} />{markingAll ? "Marking…" : "Mark All Present"}
          </button>
        </div>
      </div>
      <div className="card anim" style={{ padding: "16px 20px" }}>
        <div className="toolbar">
          <label style={{ minWidth: 200 }}>Date
            <input type="date" value={date} max={localISO()}
              onChange={(e) => setDate(e.target.value)} />
          </label>
          <span className="sp" />
          <div className="row" aria-label="Attendance summary">
            <span className="pill present" style={{ fontSize: 13, padding: "7px 14px" }}>
              <span className="sdot" />{count("present")} Present
            </span>
            <span className="pill late" style={{ fontSize: 13, padding: "7px 14px" }}>
              <Ic n="clock" s={13} />{count("late")} Late
            </span>
            <span className="pill absent" style={{ fontSize: 13, padding: "7px 14px" }}>
              <Ic n="x" s={13} />{count("absent")} Absent
            </span>
          </div>
        </div>
        <div className="belowLgSearch" style={{ marginTop: 14 }}>
          <SearchBar value={q} onChange={setQ} label="Search students"
            placeholder="Search student, roll number…" />
        </div>
      </div>
      {data.students.length === 0
        ? <Empty ic="cal" text="No students to mark yet" desc="Add students first, then take attendance here."
            cta={{ href: "/students", label: "Go to Students" }} />
        : students.length === 0
          ? <Empty ic="search" text="No students match" desc="Try a different search." />
          : <>
            <div className="card flush anim d1 hidePhone">
              <div className="table-wrap">
                <table>
                  <thead><tr>
                    <th>Roll</th><th>Student</th><th>Guardian Contact</th><th>Batch</th>
                    <th>Attendance Toggle</th><th>Status / Activity</th>
                  </tr></thead>
                  <tbody>
                    {students.map((s) => {
                      const r = rec.find((x) => x.studentId === s._id && x.date === date);
                      return (
                        <tr key={s._id}>
                          <td style={{ fontWeight: 600 }}>{s.roll}</td>
                          <td><div className="row"><Avatar n={s.name} s={36} /><b>{s.name}</b></div></td>
                          <td>{s.guardianPhone || "—"}</td>
                          <td>{s.className || "—"}</td>
                          <td>{seg(s, false)}</td>
                          <td>{r
                            ? <StatusPill status={r.status} reason={r.reason} />
                            : <span className="pill unmarked">unmarked</span>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="muted tableFoot">
                Showing {students.length} of {data.students.length} students · Auto-saved to MongoDB
              </p>
            </div>
            <div className="onlyPhone">
              {students.map((s) => {
                const r = rec.find((x) => x.studentId === s._id && x.date === date);
                return (
                  <div key={s._id} className="mcard anim">
                    <div className="row">
                      <span className="muted" style={{ fontWeight: 600 }}>
                        {String(s.roll).padStart(2, "0")}
                      </span>
                      <Avatar n={s.name} s={42} />
                      <div className="grow">
                        <b>{s.name}</b>
                        <div className="muted">
                          Roll #{s.roll}{s.className ? " · " + s.className : ""}
                          {s.guardianPhone ? " · " + s.guardianPhone : ""}
                        </div>
                      </div>
                    </div>
                    <div style={{ marginTop: 13 }}>{seg(s, true)}</div>
                    {r?.reason && <div className="muted" style={{ marginTop: 9 }}>{r.reason}</div>}
                  </div>
                );
              })}
            </div>
          </>}
      {reasonFor && (
        <Modal title={`${reasonFor.status === "late" ? "Late" : "Absent"} — ${reasonFor.student.name}`}
          onClose={() => setReasonFor(null)}>
          <p className="muted" style={{ marginTop: 8 }}>Reason (optional)</p>
          <div className="reasonChips" role="group" aria-label="Quick reasons">
            {REASONS.map((r) => (
              <button key={r} type="button"
                className={"chipbtn" + (reasonChip === r ? " on" : "")}
                aria-pressed={reasonChip === r}
                onClick={() => setReasonChip(reasonChip === r ? "" : r)}>
                {r}
              </button>
            ))}
          </div>
          <label>Custom reason
            <input value={reasonText} onChange={(e) => setReasonText(e.target.value)}
              placeholder="Type a reason (optional)" />
          </label>
          <div className="modalActions">
            <button type="button" className="btn btn-ghost"
              onClick={() => setReasonFor(null)} disabled={savingReason}>Cancel</button>
            <button type="button" className="btn" onClick={saveReason} disabled={savingReason}>
              {savingReason ? "Saving…" : "Save"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
