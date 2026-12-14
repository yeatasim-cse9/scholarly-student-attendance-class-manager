import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rules = fs.readFileSync(path.resolve('firestore.rules'), 'utf8');
const blueprint = JSON.parse(fs.readFileSync(path.resolve('firebase-blueprint.json'), 'utf8'));

test('firestore.rules enforces global default deny catch-all first', () => {
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('every collection in firebase-blueprint.json has an explicit match block', () => {
  const collections = Object.keys(blueprint.firestore);
  for (const colPath of collections) {
    const cleanPath = colPath.replace(/^\//, '');
    assert.ok(rules.includes(`match /${cleanPath}`), `Missing match block for ${cleanPath}`);
  }
});

test('rules require verified authorized teacher email and enforce strict owner isolation on list', () => {
  assert.ok(rules.includes('request.auth.token.email_verified == true'));
  assert.ok(rules.includes('function isAuthorizedTeacher()'));
  assert.doesNotMatch(rules, /allow list:\s*if\s*isSignedIn\(\);/);
  assert.ok(rules.includes('allow list: if isAuthorizedTeacher() && existing().ownerId == request.auth.uid;'));
});

test('rules validate parent student existence on attendance record creation', () => {
  assert.ok(rules.includes('exists(/databases/$(database)/documents/students/$(incoming().studentId))'));
  assert.ok(rules.includes('get(/databases/$(database)/documents/students/$(incoming().studentId)).data.ownerId == request.auth.uid'));
});

test('rules enforce server timestamps and immutable ownership/creation timestamps', () => {
  assert.ok(rules.includes('incoming().createdAt == request.time'));
  assert.ok(rules.includes('incoming().updatedAt == request.time'));
  assert.ok(rules.includes('incoming().createdAt == existing().createdAt'));
  assert.ok(rules.includes('incoming().ownerId == existing().ownerId'));
});

test('rules guard all single-doc path variables with isValidId and enforce hasOnly on updates', () => {
  for (const param of ['userId', 'studentId', 'recordId', 'holidayId', 'announcementId']) {
    assert.ok(rules.includes(`isValidId(${param})`), `Missing isValidId(${param})`);
  }
  assert.ok(rules.includes('affectedKeys().hasOnly'));
});
