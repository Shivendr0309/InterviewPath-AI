import test from "node:test";
import assert from "node:assert/strict";
import { evaluateAnswer, finalEvaluation } from "../controllers/interviewController.js";
import InterviewQuestion from "../models/InterviewQuestion.js";

const responseRecorder = () => ({
  statusCode: 200,
  body: null,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

test("answer evaluation looks up a question within the authenticated user's scope", async (t) => {
  let query;
  t.mock.method(InterviewQuestion, "findOne", async (filter) => {
    query = filter;
    return null;
  });
  const res = responseRecorder();
  await evaluateAnswer({
    user: { id: "user-a" },
    body: { questionId: "question-from-user-b", answer: "My answer" },
  }, res);
  assert.deepEqual(query, { _id: "question-from-user-b", userId: "user-a" });
  assert.equal(res.statusCode, 404);
});

test("final evaluation rejects duplicate question IDs before loading questions", async () => {
  const res = responseRecorder();
  await finalEvaluation({
    user: { id: "user-a" },
    body: {
      role: "Software Engineer",
      responses: [
        { questionId: "same-question", answer: "First answer" },
        { questionId: "same-question", answer: "Second answer" },
      ],
    },
  }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /unique question ID/);
});

test("final evaluation rejects empty or oversized answers", async () => {
  const res = responseRecorder();
  await finalEvaluation({
    user: { id: "user-a" },
    body: {
      role: "Software Engineer",
      responses: [{ questionId: "question-1", answer: " " }],
    },
  }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /non-empty answer/);
});

test("final evaluation rejects questions that do not belong to the authenticated user", async (t) => {
  let query;
  t.mock.method(InterviewQuestion, "find", async (filter) => {
    query = filter;
    return [];
  });
  const res = responseRecorder();
  await finalEvaluation({
    user: { id: "user-a" },
    body: {
      role: "Software Engineer",
      responses: [{ questionId: "question-from-user-b", answer: "My answer" }],
    },
  }, res);
  assert.deepEqual(query, {
    _id: { $in: ["question-from-user-b"] },
    userId: "user-a",
  });
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /invalid or have expired/);
});
