import test from "node:test";
import assert from "node:assert/strict";
import { ai, evaluateAnswer, finalEvaluation, startInterview } from "../controllers/interviewController.js";
import InterviewQuestion from "../models/InterviewQuestion.js";
import InterviewSession from "../models/InterviewSession.js";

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


test("question generation rejects malformed MCQ options before saving", async (t) => {
  t.mock.method(ai.models, "generateContent", async () => ({
    text: JSON.stringify({
      question: "Which data structure uses FIFO?",
      options: ["Queue", "Stack", "Queue", "Tree"],
      correctAnswer: "Queue",
    }),
  }));
  let saved = false;
  t.mock.method(InterviewQuestion, "create", async () => { saved = true; });
  const res = responseRecorder();
  await startInterview({
    user: { id: "user-a" },
    body: { role: "Software Engineer", questionType: "MCQ" },
  }, res);
  assert.equal(res.statusCode, 502);
  assert.equal(saved, false);
});

test("final evaluation rejects out-of-range AI scores without persisting a session", async (t) => {
  t.mock.method(InterviewQuestion, "find", async () => [{
    _id: { toString: () => "question-1" },
    question: "Explain a hash map.",
    options: [],
    correctAnswer: null,
  }]);
  t.mock.method(ai.models, "generateContent", async () => ({
    text: JSON.stringify({
      overallScore: 12,
      technicalScore: 8,
      problemSolvingScore: 8,
      communicationScore: 8,
      strengths: ["Clear explanation"],
      weakAreas: ["Could discuss collisions"],
      recommendations: ["Review hashing"],
      questionFeedback: [{
        score: 8,
        feedback: "Good explanation.",
        strengths: ["Defined key-value mapping"],
        improvements: ["Explain collisions"],
        idealAnswer: "Describe buckets and collision handling.",
      }],
      overallFeedback: "A good attempt.",
    }),
  }));
  let saved = false;
  t.mock.method(InterviewSession, "create", async () => { saved = true; });
  const res = responseRecorder();
  await finalEvaluation({
    user: { id: "user-a" },
    body: {
      role: "Software Engineer",
      responses: [{ questionId: "question-1", answer: "A hash map stores key-value pairs." }],
    },
  }, res);
  assert.equal(res.statusCode, 502);
  assert.equal(saved, false);
});
