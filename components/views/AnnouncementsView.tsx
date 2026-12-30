"use client";
import { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import Ic from "../Icons";
import { Avatar, Empty, scrollToForm } from "../ui";
import { fmtDateTime } from "../utils";

const TABS = ["All", "Urgent", "Academic", "Events"];

export default function AnnouncementsView() {
  const { data, q, post, confirm } = useApp();
  const [tab, setTab] = useState("All");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("Academic");
  const [pinned, setPinned] = useState(false);
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState("");

  useEffect(() => {
    if (window.location.hash === "#new-ann") scrollToForm("new-ann");
  }, []);

  const list = data.announcements.filter((a) =>
    (tab === "All" || (tab === "Urgent" ? a.pinned : (a.category || "Academic") === tab)) &&
    (a.title + (a.body || "")).toLowerCase().includes(q.toLowerCase()));

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const ok = await post(
      { type: "announcement", title, body, category, pinned },
      { success: "Announcement published" });
    setBusy(false);
    if (ok) { setTitle(""); setBody(""); setCategory("Academic"); setPinned(false); }
  }
  async function del(id: string, aTitle: string) {
    const yes = await confirm({
      title: "Delete announcement?",
      body: `"${aTitle}" will be permanently deleted.`,
      confirmLabel: "Delete", danger: true,
    });
    if (!yes) return;
    setDeleting(id);
    await post({ type: "deleteAnnouncement", id }, { success: "Announcement deleted" });
    setDeleting("");
  }

  return (
    <>
      <div className="head anim">
        <div className="headText">
          <h1>
            <span className="hidePhone">Announcements Board</span>
            <span className="inlinePhone">Announcements</span>{" "}
            <span className="pill unmarked" style={{ verticalAlign: "middle" }}>
              {data.announcements.length} total
            </span>
          </h1>
          <p className="sub">Broadcast academic notices, schedules, and urgent updates</p>
        </div>
        <div className="headActions">
          <button type="button" className="btn" onClick={() => scrollToForm("new-ann")}>
            <Ic n="plus" s={16} />
            <span className="hidePhone">New Announcement</span>
            <span className="inlinePhone">New</span>
          </button>
        </div>
      </div>
      <div className="tabs anim" style={{ maxWidth: 640 }} role="tablist" aria-label="Announcement filter">
        {TABS.map((x) => (
          <button key={x} type="button" role="tab" aria-selected={tab === x}
            className={tab === x ? "on" : ""} onClick={() => setTab(x)}>
            {x === "Urgent" && <span style={{ color: "#f43f5e" }}>● </span>}
            {x}{x === "All" ? ` (${data.announcements.length})` : ""}
          </button>
        ))}
      </div>
      {list.length === 0
        ? <Empty ic="mega" text="No announcements yet" desc="Publish the first notice using the form below." />
        : (
          <div className="gridA" style={{ marginTop: 6 }}>
            {list.map((a, i) => (
              <div key={a._id} className={"card anim d" + (i % 4)}>
                <div className="row">
                  <span className={"pill " + (a.pinned ? "absent" : "blue")}>
                    {a.pinned ? "HIGH PRIORITY" : "NOTICE"}
                  </span>
                  <span style={{ flex: 1 }} />
                  <span className="muted mono" style={{ fontSize: 12 }}>{fmtDateTime(a.createdAt)}</span>
                </div>
                <h2 style={{ marginTop: 13, lineHeight: 1.4 }}>{a.title}</h2>
                {a.body && <p className="muted" style={{ lineHeight: 1.65 }}>{a.body}</p>}
                <div className="row" style={{
                  marginTop: 14, borderTop: "1px solid var(--border)", paddingTop: 13,
                }}>
                  <Avatar n={a.by || "Admin"} s={26} />
                  <span className="muted" style={{ fontWeight: 600 }}>{a.by || "Admin"}</span>
                  <span className="pill unmarked">{a.category || "Academic"}</span>
                  <span style={{ flex: 1 }} />
                  <button type="button" className="btn btn-danger btn-sm"
                    aria-label={"Delete announcement " + a.title}
                    disabled={deleting === a._id} onClick={() => del(a._id, a.title)}>
                    {deleting === a._id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      <div className="card anim" id="new-ann">
        <h2>+ New Announcement</h2>
        <form onSubmit={publish} style={{ marginTop: 14, display: "grid", gap: 12 }}>
          <label>Title
            <input required placeholder="Notice title" value={title}
              onChange={(e) => setTitle(e.target.value)} /></label>
          <label>Body
            <textarea placeholder="Details…" rows={3} value={body}
              onChange={(e) => setBody(e.target.value)} /></label>
          <div className="row">
            <label style={{ minWidth: 180 }}>Category
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>Academic</option><option>Events</option><option>Administrative</option>
              </select></label>
            <label className="check" style={{ marginTop: 22 }}>
              <input type="checkbox" checked={pinned}
                onChange={(e) => setPinned(e.target.checked)} />
              High priority / pinned
            </label>
          </div>
          <div>
            <button type="submit" className="btn" disabled={busy}>
              <Ic n="mega" s={15} />{busy ? "Publishing…" : "Publish Announcement"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
