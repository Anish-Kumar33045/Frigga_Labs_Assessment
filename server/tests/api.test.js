process.env.JWT_SECRET = "campusfix-test-secret";

const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const User = require("../src/models/User");
const Issue = require("../src/models/Issue");

let mongo;

const issueInput = {
  title: "Broken library light",
  description: "The ceiling light outside the library is not working.",
  category: "Electrical",
  location: "Library entrance",
  priority: "High",
};

const createUser = (overrides = {}) =>
  User.create({
    name: overrides.name || "Student One",
    email: overrides.email || "student@example.com",
    password: overrides.password || "password123",
    role: overrides.role || "STUDENT",
  });

const login = async (email, password) => {
  const response = await request(app).post("/api/auth/login").send({ email, password });
  return response.body.token;
};

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Issue.deleteMany({})]);
});

test("register creates a STUDENT and ignores a role escalation field", async () => {
  const response = await request(app).post("/api/auth/register").send({
    name: "Student One",
    email: "student@example.com",
    password: "password123",
    role: "ADMIN",
  });

  expect(response.statusCode).toBe(201);
  expect(response.body.user.role).toBe("STUDENT");
  expect(response.body.token).toBeTruthy();
});

test("login rejects invalid credentials", async () => {
  await createUser();
  const response = await request(app).post("/api/auth/login").send({
    email: "student@example.com",
    password: "wrong-password",
  });

  expect(response.statusCode).toBe(401);
});

test("protected routes reject missing authentication", async () => {
  const response = await request(app).get("/api/issues");
  expect(response.statusCode).toBe(401);
});

test("rejects invalid registration input", async () => {
  const response = await request(app).post("/api/auth/register").send({
    name: "A",
    email: "not-an-email",
    password: "1",
  });

  expect(response.statusCode).toBe(400);
});

test("student creates and retrieves only their own issues", async () => {
  const student = await createUser();
  const other = await createUser({
    name: "Student Two",
    email: "other@example.com",
  });
  const token = await login("student@example.com", "password123");

  const created = await request(app)
    .post("/api/issues")
    .set("Authorization", `Bearer ${token}`)
    .send(issueInput);

  expect(created.statusCode).toBe(201);
  expect(created.body.issue.status).toBe("Open");
  expect(created.body.issue.reporter.email).toBe(student.email);

  await Issue.create({
    ...issueInput,
    title: "Another issue",
    reporter: other._id,
  });

  const list = await request(app)
    .get("/api/issues")
    .set("Authorization", `Bearer ${token}`);

  expect(list.statusCode).toBe(200);
  expect(list.body.issues).toHaveLength(1);

  const detail = await request(app)
    .get(`/api/issues/${created.body.issue._id}`)
    .set("Authorization", `Bearer ${token}`);
  expect(detail.statusCode).toBe(200);
});

test("student cannot view, edit, or delete another student's issue", async () => {
  const owner = await createUser();
  const other = await createUser({
    name: "Student Two",
    email: "other@example.com",
  });
  const issue = await Issue.create({ ...issueInput, reporter: owner._id });
  const token = await login("other@example.com", "password123");

  const detail = await request(app)
    .get(`/api/issues/${issue._id}`)
    .set("Authorization", `Bearer ${token}`);
  expect(detail.statusCode).toBe(403);

  const edit = await request(app)
    .patch(`/api/issues/${issue._id}`)
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Changed title" });
  expect(edit.statusCode).toBe(403);

  const remove = await request(app)
    .delete(`/api/issues/${issue._id}`)
    .set("Authorization", `Bearer ${token}`);
  expect(remove.statusCode).toBe(403);
});

test("student can edit and delete an unresolved issue", async () => {
  const student = await createUser();
  const issue = await Issue.create({ ...issueInput, reporter: student._id });
  const token = await login("student@example.com", "password123");

  const edited = await request(app)
    .patch(`/api/issues/${issue._id}`)
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Updated library light", priority: "Medium" });

  expect(edited.statusCode).toBe(200);
  expect(edited.body.issue.title).toBe("Updated library light");

  const removed = await request(app)
    .delete(`/api/issues/${issue._id}`)
    .set("Authorization", `Bearer ${token}`);
  expect(removed.statusCode).toBe(200);
  expect(await Issue.countDocuments()).toBe(0);
});

test("resolved issue cannot be edited or deleted by student", async () => {
  const student = await createUser();
  const issue = await Issue.create({
    ...issueInput,
    reporter: student._id,
    status: "Resolved",
  });
  const token = await login("student@example.com", "password123");

  const edit = await request(app)
    .patch(`/api/issues/${issue._id}`)
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Updated title" });
  expect(edit.statusCode).toBe(409);

  const remove = await request(app)
    .delete(`/api/issues/${issue._id}`)
    .set("Authorization", `Bearer ${token}`);
  expect(remove.statusCode).toBe(409);
});

test("admin can view all issues, update status, and read stats", async () => {
  const student = await createUser();
  const admin = await createUser({
    name: "Admin",
    email: "admin@example.com",
    role: "ADMIN",
  });
  const issue = await Issue.create({ ...issueInput, reporter: student._id });
  const token = await login("admin@example.com", "password123");

  const list = await request(app)
    .get("/api/issues")
    .set("Authorization", `Bearer ${token}`);
  expect(list.statusCode).toBe(200);
  expect(list.body.issues).toHaveLength(1);

  const updated = await request(app)
    .patch(`/api/issues/${issue._id}/status`)
    .set("Authorization", `Bearer ${token}`)
    .send({ status: "Resolved" });
  expect(updated.statusCode).toBe(200);
  expect(updated.body.issue.status).toBe("Resolved");

  const stats = await request(app)
    .get("/api/admin/stats")
    .set("Authorization", `Bearer ${token}`);
  expect(stats.statusCode).toBe(200);
  expect(stats.body.stats.total).toBe(1);
  expect(stats.body.stats.resolved).toBe(1);
  expect(admin.role).toBe("ADMIN");
});

test("student cannot update status or access admin stats", async () => {
  const student = await createUser();
  const issue = await Issue.create({ ...issueInput, reporter: student._id });
  const token = await login("student@example.com", "password123");

  const status = await request(app)
    .patch(`/api/issues/${issue._id}/status`)
    .set("Authorization", `Bearer ${token}`)
    .send({ status: "Resolved" });
  expect(status.statusCode).toBe(403);

  const stats = await request(app)
    .get("/api/admin/stats")
    .set("Authorization", `Bearer ${token}`);
  expect(stats.statusCode).toBe(403);
});

test("rejects invalid issue input and invalid MongoDB ID", async () => {
  const student = await createUser();
  const token = await login("student@example.com", "password123");

  const invalidIssue = await request(app)
    .post("/api/issues")
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Bad", category: "Unknown" });
  expect(invalidIssue.statusCode).toBe(400);

  const invalidId = await request(app)
    .get("/api/issues/not-an-id")
    .set("Authorization", `Bearer ${token}`);
  expect(invalidId.statusCode).toBe(400);
});
