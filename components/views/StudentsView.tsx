"use client";
import { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import Ic from "../Icons";
import { Avatar, Empty, SearchBar, Stat, scrollToForm } from "../ui";
import { csvCell, downloadCSV, localISO, pct } from "../utils";

export default function StudentsView() {
  const { data, q, setQ, post, confirm, toast } = useApp();
  const [cls, setCls] = useState("All");
  const [name, setName] = useState("");
  const [roll, setRoll] = useState("");
  const [className, setClassName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState("");

  useEffect(() => {
    if (window.location.hash === "#add-student") scrollToForm("add-student");
  }, []);

  const rec = data.attendance;
  const present = rec.filter((r) => r.status === "present").length;
  const late = rec.filter((r) => r.status === "late").length;
  const classes = [...new Set(data.students.map((s) => s.className || "No class"))];
  const students = data.students.filter((s) =>
    (cls === "All" || (s.className || "No class") === cls) &&
    (s.name + s.roll + (s.className || "") + (s.guardianPhone || ""))
      .toLowerCase().includes(q.toLowerCase()));
  const rateOf = (id: string) => {
    const r = rec.filter((x) => x.studentId === id);
    return r.length
      ? Math.round((r.filter((x) => x.status !== "absent").length / r.length) * 1000) / 10
      : null;
  };
  const todayCount = rec.filter((r) => r.date === localISO() && r.status !== "absent").length;

  async function addStudent(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const ok = await post(
      { type: "student", name, roll, className, guardianPhone: phone },
      { success: "Student added" });
    setBusy(false);
    if (ok) { setName(""); setRoll(""); setClassName(""); setPhone(""); }
  }
  async function del(id: string, sName: string) {
    const yes = await confirm({
      title: "Delete student?",
      body: `${sName} and all of their attendance records will be permanently deleted.`,
      confirmLabel: "Delete", danger: true,
    });
    if (!yes) return;
    setDeleting(id);
    await post({ type: "deleteStudent", id }, { success: "Student deleted" });
    setDeleting("");
  }
  function exportCSV() {
    downloadCSV("students.csv",
      "name,roll,className,guardianPhone\n" +
      data.students.map((s) => [s.name, s.roll, s.className, s.guardianPhone].map(csvCell).join(",")).join("\n"));
  }

  return (
    <>
      <div className="head anim">
        <div className="headText">
          <h1>Students{" "}
            <span className="pill unmarked" style={{ verticalAlign: "middle" }}>
              {data.students.length} Enrolled
            </span>
          </h1>
          <p className="sub">Academic student records, enrollment directory, and attendance history.</p>
        </div>
        <div className="headActions">
          <button type="button" className="btn btn-ghost" onClick={exportCSV}
            disabled={data.students.length === 0}>
            <Ic n="down" s={15} />Export CSV
          </button>
          <button type="button" className="btn" onClick={() => scrollToForm("add-student")}>
            <Ic n="plus" s={16} />Add Student
          </button>
        </div>
      </div>
      <div className="grid hidePhone">
        <Stat lab="Total Students" val={data.students.length} small="Enrolled roster"
          ic="users" bg="var(--badge-green)" fg="#15803d" col="#10b981" />
        <Stat lab="Active Attendance" val={pct(present + late, rec.length)} small="All records"
          ic="cal" bg="var(--badge-blue)" fg="#0284c7" col="#0284c7" cls="d1" />
        <Stat lab="Present Today" val={`${todayCount} / ${data.students.length}`} small="Today"
          ic="check" bg="var(--badge-green)" fg="#15803d" col="#10b981" cls="d2" />
        <Stat lab="Classes" val={classes.length} small={classes.join(", ") || "—"}
          ic="cap" bg="var(--badge-amber)" fg="#d97706" col="#f59e0b" cls="d3" />
      </div>
      <div className="belowLgSearch">
        <SearchBar value={q} onChange={setQ} label="Search students"
          placeholder="Search by name, roll number, or ID…" />
      </div>
      <div className="chips" role="group" aria-label="Filter by class">
        <button type="button" className={"chipbtn" + (cls === "All" ? " on" : "")}
          onClick={() => setCls("All")}>All Students ({data.students.length})</button>
        {classes.map((c) => (
          <button key={c} type="button" className={"chipbtn" + (cls === c ? " on" : "")}
            onClick={() => setCls(c)}>
            {c} ({data.students.filter((s) => (s.className || "No class") === c).length})
          </button>
        ))}
      </div>
      {students.length === 0
        ? <Empty ic="users" text={q || cls !== "All"
            ? "No students match your search."
            : "No students yet — add the first student below."} />
        : <>
          <div className="card flush anim hidePhone">
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Student</th><th>Roll No</th><th>Class &amp; Batch</th><th>Contact</th>
                  <th>Attendance Rate</th><th>Status</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {students.map((s) => {
                    const p = rateOf(s._id);
                    return (
                      <tr key={s._id}>
                        <td><div className="row"><Avatar n={s.name} /><b>{s.name}</b></div></td>
                        <td><span className="pill unmarked mono">ROLL-{s.roll}</span></td>
                        <td>{s.className || "—"}</td>
                        <td>{s.guardianPhone || "—"}</td>
                        <td><b style={{ color: "var(--greenD)" }}>{p == null ? "—" : p + "%"}</b></td>
                        <td><span className="pill present"><span className="sdot" />Active</span></td>
                        <td>
                          <button type="button" className="btn btn-danger btn-sm"
                            aria-label={"Delete " + s.name} disabled={deleting === s._id}
                            onClick={() => del(s._id, s.name)}>
                            {deleting === s._id ? "Deleting…" : "Delete"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="muted tableFoot">
              Showing {students.length} of {data.students.length} students
            </div>
          </div>
          <div className="onlyPhone">
            {students.map((s) => {
              const p = rateOf(s._id);
              return (
                <div key={s._id} className="mcard anim">
                  <div className="row" style={{ alignItems: "flex-start" }}>
                    <Avatar n={s.name} s={48} />
                    <div className="grow">
                      <b style={{ fontSize: 15.5 }}>{s.name}</b>
                      <div className="muted">Roll&nbsp; #{s.roll}</div>
                      <div className="muted">
                        {s.className || "—"}{s.guardianPhone ? " • " + s.guardianPhone : ""}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span className="pill present"><span className="sdot" />Active</span>
                      <div className="muted" style={{ marginTop: 6 }}>
                        {p == null ? "No data" : p + "% Attd"}
                      </div>
                    </div>
                  </div>
                  <div className="row" style={{ justifyContent: "flex-end", marginTop: 8 }}>
                    <button type="button" className="btn btn-danger btn-sm"
                      aria-label={"Delete " + s.name} disabled={deleting === s._id}
                      onClick={() => del(s._id, s.name)}>
                      {deleting === s._id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>}
      <div className="card anim" id="add-student">
        <h2>+ Add Student</h2>
        <p className="sub">Add a new student to the roster</p>
        <form onSubmit={addStudent} style={{ marginTop: 14 }}>
          <div className="gridA" style={{ gap: 12 }}>
            <label>Full name
              <input required placeholder="Student name" value={name}
                onChange={(e) => setName(e.target.value)} /></label>
            <label>Roll
              <input required placeholder="01" value={roll}
                onChange={(e) => setRoll(e.target.value)} /></label>
            <label>Class &amp; Batch
              <input placeholder="Class 8 · A" value={className}
                onChange={(e) => setClassName(e.target.value)} /></label>
            <label>Guardian phone
              <input placeholder="01XXXXXXXXX" inputMode="tel" value={phone}
                onChange={(e) => setPhone(e.target.value)} /></label>
          </div>
          <button type="submit" className="btn" style={{ marginTop: 14 }} disabled={busy}>
            <Ic n="plus" s={16} />{busy ? "Adding…" : "Add Student"}
          </button>
        </form>
        <h2 style={{ marginTop: 24 }}>Import CSV</h2>
        <p className="sub">Columns: name, roll, className, guardianPhone</p>
        <input type="file" accept=".csv" aria-label="Import CSV" style={{ marginTop: 10 }}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            const text = await f?.text();
            e.target.value = "";
            if (!text) return;
            const rows = text.trim().split("\n").slice(1).map((l) => {
              const [n, r, c, g] = l.split(",");
              return { name: n?.trim(), roll: r?.trim(), className: c?.trim(), guardianPhone: g?.trim() };
            });
            const ok = await post({ type: "import", students: rows },
              { success: "Students imported" });
            if (!ok) toast("error", "Import failed — check the CSV format.");
          }} />
      </div>
    </>
  );
}
