import type { Lang } from "./types";

export const ini = (n: string) =>
  (n || "?").trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();

const AVC: [string, string][] = [
  ["var(--badge-green)", "#1e7d4f"], ["var(--badge-amber)", "#b26a00"],
  ["var(--badge-blue)", "#2b5cb8"], ["var(--badge-red)", "#c0392b"],
  ["var(--badge-purple)", "#7d3fc9"], ["var(--badge-green)", "#00796b"],
  ["var(--badge-red)", "#ad3a6b"], ["var(--badge-blue)", "#456273"],
];
export const avc = (n: string) =>
  AVC[[...(n || "x")].reduce((a, c) => a + c.charCodeAt(0), 0) % AVC.length];

/** Local YYYY-MM-DD (never UTC — fixes the UTC+6 off-by-one bug). */
export function localISO(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Timestamps always in Latin digits (en-GB) — no Bengali-digit/AM-PM mix, no tofu. */
const dtf = new Intl.DateTimeFormat("en-GB", {
  year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true,
});
const df = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const tf = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
export const fmtDateTime = (v: string | Date) => dtf.format(new Date(v));
export const fmtDate = (v: string | Date) => df.format(new Date(v));
export const fmtTime = (v: string | Date) => tf.format(new Date(v));

export const pct = (n: number, d: number) => (d ? Math.round((n / d) * 1000) / 10 + "%" : "—");
export const plural = (n: number, one: string, many?: string) =>
  `${n} ${n === 1 ? one : many || one + "s"}`;

export function downloadCSV(name: string, text: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export const csvCell = (v: unknown) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

/* ---------- tiny i18n: EN | বাংলা toggle (persisted) ---------- */
const STR: Record<string, { en: string; bn: string }> = {
  dashboard: { en: "Dashboard", bn: "ড্যাশবোর্ড" },
  students: { en: "Students", bn: "শিক্ষার্থী" },
  attendance: { en: "Attendance", bn: "উপস্থিতি" },
  announcements: { en: "Announcements", bn: "নোটিশ" },
  reports: { en: "Reports", bn: "রিপোর্ট" },
  users: { en: "Users", bn: "ব্যবহারকারী" },
  audit: { en: "Audit Log", bn: "অডিট লগ" },
  system: { en: "System", bn: "সিস্টেম" },
  settings: { en: "Settings", bn: "সেটিংস" },
  help: { en: "Help & Support", bn: "সাহায্য ও সাপোর্ট" },
  overview: { en: "Overview", bn: "ওভারভিউ" },
  academics: { en: "Academics", bn: "একাডেমিক" },
  administration: { en: "Administration", bn: "প্রশাসন" },
  support: { en: "Support", bn: "সাপোর্ট" },
  signOut: { en: "Sign out", bn: "সাইন আউট" },
  search: { en: "Search students, classes…", bn: "শিক্ষার্থী, ক্লাস খুঁজুন…" },
  today: { en: "Today", bn: "আজ" },
  home: { en: "Home", bn: "হোম" },
  attend: { en: "Attend", bn: "হাজিরা" },
  notices: { en: "Notices", bn: "নোটিশ" },
  more: { en: "More", bn: "আরো" },
  teacherSignIn: { en: "Teacher sign in", bn: "শিক্ষক সাইন ইন" },
  loginSub: { en: "Access your classroom attendance & analytics", bn: "আপনার ক্লাসের উপস্থিতি ও অ্যানালিটিক্স দেখুন" },
  email: { en: "Email Address", bn: "ইমেইল ঠিকানা" },
  password: { en: "Password", bn: "পাসওয়ার্ড" },
  forgot: { en: "Forgot password?", bn: "পাসওয়ার্ড ভুলে গেছেন?" },
  remember: { en: "Remember me on this device", bn: "এই ডিভাইসে আমাকে মনে রাখুন" },
  loginBtn: { en: "Login to Dashboard", bn: "ড্যাশবোর্ডে লগইন" },
  operational: { en: "Operational", bn: "সচল" },
  academicYear: { en: "Academic Year 2026–2027", bn: "শিক্ষাবর্ষ ২০২৬–২০২৭" },
  welcome: { en: "স্বাগতম", bn: "স্বাগতম" },
  darkMode: { en: "Switch to dark mode", bn: "ডার্ক মোড চালু করুন" },
  lightMode: { en: "Switch to light mode", bn: "লাইট মোড চালু করুন" },
};
export const t = (lang: Lang, key: string) => STR[key]?.[lang] || STR[key]?.en || key;
