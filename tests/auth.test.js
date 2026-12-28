"use strict";
// Run after `npm install` inside project/:  node --test ../tests/auth.test.js
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { hashPassword, verifyPassword, validateSignup } = require("../project/server.js");

test("passwords are hashed with a salt and verify correctly", () => {
  const stored = hashPassword("correct horse battery");
  assert.notEqual(stored, "correct horse battery");
  assert.match(stored, /^[0-9a-f]+:[0-9a-f]+$/);
  assert.equal(verifyPassword("correct horse battery", stored).ok, true);
  assert.equal(verifyPassword("wrong password", stored).ok, false);
  assert.notEqual(hashPassword("correct horse battery"), stored); // random salt
});

test("legacy plaintext records are recognised for upgrade", () => {
  assert.deepEqual(verifyPassword("oldpass", "oldpass"), { ok: true, legacy: true });
  assert.equal(verifyPassword("nope", "oldpass").ok, false);
});

test("signup validation rejects bad email, short password and unknown roles", () => {
  const good = { username: "Ahmed", email: "a@example.com", password: "12345678", role: "seller" };
  assert.equal(validateSignup(good), null);
  assert.notEqual(validateSignup({ ...good, email: "not-an-email" }), null);
  assert.notEqual(validateSignup({ ...good, password: "short" }), null);
  assert.notEqual(validateSignup({ ...good, role: "admin" }), null);
  assert.notEqual(validateSignup({ ...good, username: "A" }), null);
});
