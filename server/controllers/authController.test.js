const assert = require("node:assert/strict");
const { test } = require("node:test");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { registerUser } = require("./authController");

const smtpVariables = ["SMTP_HOST", "SMTP_PORT", "SMTP_SECURE", "SMTP_USER", "SMTP_PASS", "SMTP_FROM"];
const validRegistration = {
  name: "Test User",
  email: "registration-test@example.com",
  phone: "9876543210",
  password: "TestPassword1",
};

const createResponse = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

const restore = (originals, env) => {
  User.findOne = originals.findOne;
  User.create = originals.create;
  for (const variable of smtpVariables) {
    if (env[variable] === undefined) delete process.env[variable];
    else process.env[variable] = env[variable];
  }
};

test("registration creates an account immediately without SMTP settings", async (t) => {
  const originals = { findOne: User.findOne, create: User.create };
  const env = Object.fromEntries(smtpVariables.map((key) => [key, process.env[key]]));
  let createdUser;
  t.after(() => restore(originals, env));

  for (const variable of smtpVariables) process.env[variable] = "";
  User.findOne = async () => null;
  User.create = async (user) => {
    createdUser = { ...user, _id: "test-user-id", profilePicture: "" };
    return createdUser;
  };

  const response = createResponse();
  await registerUser({ body: validRegistration }, response);

  assert.equal(response.statusCode, 201);
  assert.equal(response.body.message, "Account created successfully. You can now sign in.");
  assert.equal(response.body.user.email, validRegistration.email);
  assert.ok(createdUser);
  assert.notEqual(createdUser.password, validRegistration.password);
  assert.equal(await bcrypt.compare(validRegistration.password, createdUser.password), true);
});

test("registration rejects an email that already has an account", async (t) => {
  const originals = { findOne: User.findOne, create: User.create };
  t.after(() => {
    User.findOne = originals.findOne;
    User.create = originals.create;
  });

  User.findOne = async () => ({ _id: "existing-user-id" });
  User.create = async () => {
    throw new Error("An existing account must not be recreated.");
  };

  const response = createResponse();
  await registerUser({ body: validRegistration }, response);

  assert.equal(response.statusCode, 409);
  assert.equal(response.body.message, "Email already exists.");
});
