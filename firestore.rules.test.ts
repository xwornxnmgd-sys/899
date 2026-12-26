import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rules = fs.readFileSync('firestore.rules', 'utf8');

test('rules start with rules_version 2 and default-deny catch-all', () => {
  assert.match(rules, /rules_version\s*=\s*'2';/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
});

test('dirty dozen static policy checks are present in firestore.rules', () => {
  assert.match(rules, /email_verified == true/, 'Email verification gate required');
  assert.match(rules, /incoming\(\)\.userId == request\.auth\.uid/, 'Owner identity binding required');
  assert.match(rules, /incoming\(\)\.status == 'pending'/, 'Initial status must be pending');
  assert.match(rules, /incoming\(\)\.createdAt == request\.time/, 'Server timestamp required on create');
  assert.match(rules, /data\.updatedAt == request\.time/, 'Server timestamp required on update');
  assert.match(rules, /existing\(\)\.status == 'pending'/, 'Terminal state locking required');
  assert.match(rules, /resource\.data\.userId == request\.auth\.uid/, 'Scoped list enforcement required');
  assert.match(rules, /hasOnly\(/, 'Shadow field protection required');
  assert.match(rules, /isValidId\(/, 'ID poisoning guard required');
  assert.match(rules, /match \/admins\/\{adminUid\}/, 'Admin ACL collection protected');
});
