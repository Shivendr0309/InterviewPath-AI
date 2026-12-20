import test from "node:test";
import assert from "node:assert/strict";
import { saveInterviewDraft, getInterviewDraft } from "../controllers/interviewDraftController.js";
import InterviewDraft from "../models/InterviewDraft.js";
import InterviewQuestion from "../models/InterviewQuestion.js";

const responseRecorder = () => ({
  statusCode: 200,
  body: null,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

const validPayload = {
  role: "Backend Developer",
  questionCount: 5,
  questionNumber: 1,
  questionId: "507f1f77bcf86cd799439011",
  question: "Explain database indexing.",
  options: [],
  answer: "",
  previousQuestions: ["Explain database indexing."],
  responses: [],
};

test("draft save rejects invalid question IDs before database access", async () => {
  const res = responseRecorder();
  await saveInterviewDraft({ user: { id: "507f1f77bcf86cd799439099" }, body: { ...validPayload, questionId: "not-an-id" }, params: {} }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /valid role and current question/);
});

test("draft save verifies current question belongs to the authenticated user", async (t) => {
  let filter;
  t.mock.method(InterviewQuestion, "findOne", (query) => { filter = query; return { select: async () => null }; });
  const res = responseRecorder();
  await saveInterviewDraft({ user: { id: "507f1f77bcf86cd799439099" }, body: validPayload, params: {} }, res);
  assert.deepEqual(filter, { _id: validPayload.questionId, userId: "507f1f77bcf86cd799439099" });
  assert.equal(res.statusCode, 404);
});

test("draft retrieval is scoped to the authenticated user", async (t) => {
  let filter;
  t.mock.method(InterviewDraft, "findOne", async (query) => { filter = query; return null; });
  const res = responseRecorder();
  await getInterviewDraft({ user: { id: "507f1f77bcf86cd799439099" }, params: { id: "507f1f77bcf86cd799439011" } }, res);
  assert.deepEqual(filter, { _id: "507f1f77bcf86cd799439011", userId: "507f1f77bcf86cd799439099" });
  assert.equal(res.statusCode, 404);
});
