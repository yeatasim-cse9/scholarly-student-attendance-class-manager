"use client";
import { useState } from "react";
import Link from "next/link";
import { useApp } from "../AppContext";
import Ic from "../Icons";

const RULES = [
  ["notifySms", "Notify Absences via SMS",
    "Send automated SMS alerts to parents on unexcused absence."],
  ["autoReminder", "Auto-Attendance Reminders",
    "Alert teachers if attendance is not submitted by 10:00 AM."],
  ["absenceFlag", "Consecutive Absence Flag",
    "Highlight students absent for 3+ consecutive days."],
] as const;
type RuleKey = (typeof RULES)[number][0];

export default function SettingsView() {
  const { data, admin, post, confirm, reload, toast, schoolName } = useApp();
  const s = data.settings;
  const [school, setSchool] = useState(s.schoolName === "Scholarly" ? "K1 Academy" : s.schoolName);
  const [year, setYear] = useState(s.academicYear || "");
  const [late, setLate] = useState(String(s.lateThreshold ?? 15));
  const [holidays, setHolidays] = useState((s.holidays || []).join(", "));
  const [rules, setRules] = useState<Record<RuleKey, boolean>>({
    notifySms: s.notifySms ?? true,
    autoReminder: s.autoReminder ?? true,
    absenceFlag: s.absenceFlag ?? false,
  });
  const [saving, setSaving] = useState(false);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [restoring, setRestoring] = useState(false);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    await post({
      type: "settings", schoolName: school, academicYear: year,
      lateThreshold: Number(late) || 0,
      notifySms: rules.notifySms, autoReminder: rules.autoReminder,
      absenceFlag: rules.absenceFlag,
      holidays: holidays.split(",").map((x) => x.trim()).filter(Boolean),
    }, { success: "Settings saved" });
    setSaving(false);
  }
  async function changePw(e: React.FormEvent) {
    e.preventDefault();
    if (pwBusy) return;
    setPwBusy(true);
    const ok = await post(
      { type: "changePassword", currentPassword: currentPw, newPassword: newPw },
      { success: "Password changed" });
    setPwBusy(false);
    if (ok) { setCurrentPw(""); setNewPw(""); }
  }
  async function restore(file: File) {
    const yes = await confirm({
      title: "Restore backup?",
      body: "Restoring will replace all current students, attendance, and announcements. " +
        "Users and audit logs are never restored. This cannot be undone.",
      confirmLabel: "Restore", danger: true,
    });
    if (!yes) return;
    setRestoring(true);
    try {
      const j = JSON.parse(await file.text());
      const r = await fetch("/api/backup", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(j),
      });
      const res = await r.json().catch(() => ({}));
      if (!r.ok) toast("error", res.error || "Restore failed");
      else {
        toast("success", `Restored: ${res.students} students, ${res.attendance} attendance`);
        await reload();
      }
    } catch {
      toast("error", "That file is not a valid backup JSON.");
    } finally {
      setRestoring(false);
    }
  }

  return (
    <>
      <div className="head anim">
        <div className="headText">
          <h1>Settings</h1>
          <p className="sub">Manage {schoolName} policies, defaults, and your account</p>
        </div>
      </div>
      <div className="gridA">
        <div>
          <div className="card anim" style={{ marginTop: 0 }}>
            <h2>Academy Settings</h2>
            <p className="sub">Configure institution defaults and attendance thresholds</p>
            <form onSubmit={saveSettings} style={{ marginTop: 16, display: "grid", gap: 14 }}>
              <label>Academy Name
                <input aria-label="School name" value={school}
                  onChange={(e) => setSchool(e.target.value)} />
                <span className="muted" style={{ fontWeight: 400 }}>
                  Official institution name used on reports.
                </span>
              </label>
              <label>Academic Year
                <input aria-label="Academic year" value={year} placeholder="2026 - 2027"
                  onChange={(e) => setYear(e.target.value)} />
              </label>
              <label>Late Threshold (Minutes)
                <input aria-label="Late threshold" type="number" min="0" max="240" value={late}
                  onChange={(e) => setLate(e.target.value)} />
                <span className="muted" style={{ fontWeight: 400 }}>
                  Students marked late after this threshold.
                </span>
              </label>
              <label>Holidays
                <input aria-label="Holidays" value={holidays}
                  placeholder="YYYY-MM-DD, comma separated"
                  onChange={(e) => setHolidays(e.target.value)} />
              </label>
              <div>
                <h2 style={{ fontSize: 15, marginBottom: 6 }}>Attendance &amp; Notification Rules</h2>
                {RULES.map(([k, title, desc]) => (
                  <div key={k} className="row"
                    style={{ padding: "11px 0", borderBottom: "1px solid var(--border)" }}>
                    <div className="grow">
                      <b style={{ fontSize: 14 }}>{title}</b>
                      <div className="muted">{desc}</div>
                    </div>
                    <label className="switch">
                      <input type="checkbox" aria-label={title} checked={rules[k]}
                        onChange={(e) => setRules({ ...rules, [k]: e.target.checked })} />
                      <i />
                    </label>
                  </div>
                ))}
              </div>
              <div className="row" style={{ justifyContent: "flex-end" }}>
                <button type="submit" className="btn" disabled={saving}>
                  <Ic n="check" s={15} />{saving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
        <div>
          <div className="card anim d1" style={{ marginTop: 0 }}>
            <h2>Change Password</h2>
            <form onSubmit={changePw} style={{ marginTop: 14, display: "grid", gap: 12 }}>
              <label>Current password
                <input type="password" autoComplete="current-password" value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)} /></label>
              <label>New password
                <input type="password" autoComplete="new-password" placeholder="8+ characters"
                  value={newPw} onChange={(e) => setNewPw(e.target.value)} /></label>
              <div>
                <button type="submit" className="btn" disabled={pwBusy}>
                  {pwBusy ? "Changing…" : "Change Password"}
                </button>
              </div>
            </form>
          </div>
          {admin && (
            <div className="card anim d2">
              <h2>Backup / Restore</h2>
              <p className="sub">JSON backup of all students, attendance, and announcements</p>
              <p style={{ marginTop: 14 }}>
                <a href="/api/backup" className="btn btn-ghost">
                  <Ic n="down" s={15} />Download backup (JSON)
                </a>
              </p>
              <label style={{ marginTop: 14 }}>
                Restore (replaces current data)
                <input type="file" accept=".json" aria-label="Restore backup"
                  disabled={restoring}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) restore(f);
                  }} />
              </label>
              {restoring && <p className="muted" style={{ marginTop: 8 }}>Restoring…</p>}
            </div>
          )}
          <div className="card anim d3">
            <div className="row">
              <div className="grow">
                <h2>Help &amp; Support</h2>
                <p className="sub">Quick answers and guides</p>
              </div>
              <Link href="/help" className="btn btn-ghost btn-sm">
                Open Help<Ic n="chev" s={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
