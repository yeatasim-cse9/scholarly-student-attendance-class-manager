"use client";
import { useEffect, useState } from "react";
import { useApp } from "../AppContext";
import Ic from "../Icons";
import { Avatar, Empty, SearchBar, Stat, scrollToForm } from "../ui";
import { plural } from "../utils";

export default function UsersView() {
  const { data, admin, q, setQ, post, confirm } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("teacher");
  const [busy, setBusy] = useState(false);
  const [acting, setActing] = useState("");

  useEffect(() => {
    if (window.location.hash === "#add-user") scrollToForm("add-user");
  }, []);

  if (!admin) {
    return (
      <>
        <div className="head anim"><div className="headText"><h1>Users</h1></div></div>
        <Empty ic="shield" text="Admin only." />
      </>
    );
  }
  const users = data.users.filter((u) =>
    (u.name + u.email + u.role).toLowerCase().includes(q.toLowerCase()));
  const teachers = data.users.filter((u) => u.role === "teacher").length;

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const ok = await post(
      { type: "createUser", name, email, password, role },
      { success: "User created" });
    setBusy(false);
    if (ok) { setName(""); setEmail(""); setPassword(""); setRole("teacher"); }
  }
  async function del(id: string, uEmail: string) {
    const yes = await confirm({
      title: "Delete user?",
      body: `${uEmail} will lose access immediately. This cannot be undone.`,
      confirmLabel: "Delete", danger: true,
    });
    if (!yes) return;
    setActing(id);
    await post({ type: "deleteUser", id }, { success: "User deleted" });
    setActing("");
  }
  async function toggle(id: string) {
    setActing(id);
    await post({ type: "toggleUser", id }, { success: "User updated" });
    setActing("");
  }

  const actions = (u: (typeof users)[number]) => {
    const self = u.email === data.me.email;
    return (
      <div className="row">
        <button type="button" className="btn btn-ghost btn-sm" disabled={self || acting === u._id}
          title={self ? "You cannot disable yourself" : undefined}
          aria-label={(u.active === false ? "Enable " : "Disable ") + u.email}
          onClick={() => toggle(u._id)}>
          {u.active === false ? "Enable" : "Disable"}
        </button>
        <button type="button" className="btn btn-danger btn-sm" disabled={self || acting === u._id}
          title={self ? "You cannot delete yourself" : undefined}
          aria-label={"Delete user " + u.email}
          onClick={() => del(u._id, u.email)}>
          Delete
        </button>
      </div>
    );
  };
  const rolePill = (u: (typeof users)[number]) => (
    <>
      <span className={"pill " + (u.role === "admin" ? "purple" : "present")}>
        {u.role === "admin" ? "Admin" : "Teacher"}
      </span>
      {u.email === data.me.email && (
        <span className="pill blue" style={{ marginLeft: 6 }}>You</span>
      )}
    </>
  );

  return (
    <>
      <div className="head anim">
        <div className="headText">
          <h1>
            <span className="hidePhone">Users &amp; Staff Directory</span>
            <span className="inlinePhone">Users</span>
          </h1>
          <p className="sub">Manage teacher, administrator, and coordinator access</p>
        </div>
        <div className="headActions">
          <button type="button" className="btn" onClick={() => scrollToForm("add-user")}>
            <Ic n="plus" s={16} />Add User
          </button>
        </div>
      </div>
      <div className="grid">
        <Stat lab="Total Staff" val={data.users.length} small="All accounts"
          ic="users" bg="var(--badge-green)" fg="#15803d" col="#10b981" />
        <Stat lab="Teachers" val={teachers}
          small={<span className="up">
            {data.users.length ? Math.round((teachers / data.users.length) * 100) : 0}% of staff
          </span>}
          ic="cap" bg="var(--badge-blue)" fg="#0284c7" col="#0284c7" cls="d1" />
        <Stat lab="Administrators" val={data.users.filter((u) => u.role === "admin").length}
          small={<span className="pill purple" style={{ fontSize: 11 }}>System Admins</span>}
          ic="shield" bg="var(--badge-purple)" fg="#9333ea" col="#9333ea" cls="d2" />
        <Stat lab="Active Now" val={data.users.filter((u) => u.active !== false).length}
          small="Enabled accounts"
          ic="check" bg="var(--badge-amber)" fg="#d97706" col="#f59e0b" cls="d3" />
      </div>
      <div className="belowLgSearch">
        <SearchBar value={q} onChange={setQ} label="Search users"
          placeholder="Search staff by name, email, role…" />
      </div>
      {users.length === 0
        ? <Empty ic="users" text="No users match your search." />
        : <>
          <div className="card flush anim hidePhone" style={{ marginTop: 16 }}>
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Staff Member</th><th>Role</th><th>Email Address</th>
                  <th>Status</th><th>Actions</th>
                </tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td><div className="row"><Avatar n={u.name} /><b>{u.name}</b></div></td>
                      <td>{rolePill(u)}</td>
                      <td className="mono" style={{ fontSize: 13 }}>{u.email}</td>
                      <td>
                        <span className={"pill " + (u.active === false ? "absent" : "present")}>
                          <span className="sdot" />{u.active === false ? "Disabled" : "Active"}
                        </span>
                      </td>
                      <td>{actions(u)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="muted tableFoot">
              Showing {plural(users.length, "staff member")}
            </div>
          </div>
          <div className="onlyPhone" style={{ marginTop: 6 }}>
            {users.map((u) => (
              <div key={u._id} className="mcard anim">
                <div className="row">
                  <Avatar n={u.name} s={46} />
                  <div className="grow">
                    <b>{u.name}</b> {rolePill(u)}
                    <div className="muted mono" style={{ fontSize: 12.5 }}>{u.email}</div>
                    <div className="muted">{u.active === false ? "Disabled" : "Active"}</div>
                  </div>
                </div>
                <div className="row" style={{ justifyContent: "flex-end", marginTop: 10 }}>
                  {actions(u)}
                </div>
              </div>
            ))}
          </div>
        </>}
      <div className="card anim" id="add-user">
        <h2>+ Add User</h2>
        <form onSubmit={create} style={{ marginTop: 14 }}>
          <div className="gridA" style={{ gap: 12 }}>
            <label>Name
              <input required placeholder="Full name" value={name}
                onChange={(e) => setName(e.target.value)} /></label>
            <label>Email
              <input required type="email" placeholder="teacher@k1academy.edu" value={email}
                onChange={(e) => setEmail(e.target.value)} /></label>
            <label>Password
              <input required type="password" placeholder="8+ characters" value={password}
                autoComplete="new-password"
                onChange={(e) => setPassword(e.target.value)} /></label>
            <label>Role
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select></label>
          </div>
          <button type="submit" className="btn" style={{ marginTop: 14 }} disabled={busy}>
            <Ic n="plus" s={16} />{busy ? "Creating…" : "Create User"}
          </button>
        </form>
      </div>
    </>
  );
}
