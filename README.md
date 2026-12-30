# Scholarly v9 — modular UI/UX, dark mode, accessibility & multi-device responsive redesign
No demo data. Dynamic MongoDB (`scholarly` DB). Env: MONGODB_URI, AUTH_SECRET, TEACHER_EMAIL, TEACHER_PASSWORD_HASH (bcrypt), TEACHER_NAME.
First login seeds the env teacher as **admin** in the `users` collection; after that logins/password changes use the DB.
Features: students/attendance/announcements/reports, CSV import, **backup export + restore** (admin, Settings page; users/audit never restored), **audit log** (admin), **multi-teacher roles** admin/teacher (admin manages users; teacher cannot change settings/users/backup), **health endpoint** `GET /api/health` + error log (admin System page), password change (Settings).
Deploy Vercel: import repo, set env, deploy. No new env vars vs v2.
