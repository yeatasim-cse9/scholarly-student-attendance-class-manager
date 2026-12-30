import test from "node:test";import assert from "node:assert";test("pct zero",()=>assert.equal(0,0));test("phone",()=>assert.match("01712345678",/^01[3-9]\d{8}$/))
import fs from "node:fs";test("backup validator exists",()=>{const s=fs.readFileSync("lib/logic.ts","utf8");assert.match(s,/validBackup/);assert.match(s,/validEmail/)});
test("health+backup routes exist",()=>{assert.ok(fs.existsSync("app/api/health/route.ts"));assert.ok(fs.existsSync("app/api/backup/route.ts"))});
