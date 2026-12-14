# Scholarly Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Owner Isolation (PII Protection)**: Every document across `teacherProfiles`, `students`, `attendanceRecords`, `holidays`, and `announcements` belongs strictly to `ownerId == request.auth.uid`. No user may read, list, create, update, or delete another teacher's records or student PII (phone, email, guardianPhone, address).
2. **Verified Identity**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Referential Integrity**: An `AttendanceRecord` cannot be created unless `students/{incoming().studentId}` exists and belongs to the same `request.auth.uid`.
4. **Temporal & Immutable Integrity**: `ownerId` and `createdAt` are immutable after creation; `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
5. **Path & Volumetric Hardening**: All single-document path IDs must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`. Every string field has strict `.size()` bounds matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /students/stu_1` with `auth: null`.
2. **Cross-Tenant PII Read**: `GET /students/stu_1` as `uid: "attacker"` when `resource.data.ownerId == "teacher_a"`.
3. **Unscoped List Scrape**: `LIST /students` without `where("ownerId", "==", request.auth.uid)`.
4. **Identity Spoofing on Create**: `CREATE /students/stu_2` with `ownerId: "teacher_b"` while authenticated as `"teacher_a"`.
5. **Email Spoofing / Unverified User Write**: `CREATE /students/stu_3` with `auth.token.email_verified: false`.
6. **Shadow Field Injection on Create**: `CREATE /students/stu_4` including extra field `isAdmin: true`.
7. **Shadow Field Injection on Update**: `UPDATE /students/stu_1` adding `role: "superadmin"`.
8. **Orphaned Attendance Record**: `CREATE /attendanceRecords/rec_1` pointing to nonexistent `studentId: "ghost_student"`.
9. **Cross-Tenant Attendance Hijack**: `CREATE /attendanceRecords/rec_2` with `ownerId: "attacker"` pointing to `studentId` owned by `"teacher_a"`.
10. **Immutable Field Tampering**: `UPDATE /students/stu_1` attempting to modify `ownerId` or `createdAt`.
11. **Client Timestamp Forgery**: `CREATE /holidays/hol_1` with backdated client `createdAt` instead of `request.time`.
12. **Resource / Value Poisoning**: `UPDATE /attendanceRecords/rec_1` setting `status: "invalid_status"` or a 500-char `reason` string, or path ID containing `../bad!id` or >128 chars.
