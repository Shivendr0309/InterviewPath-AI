import test from "node:test";
import assert from "node:assert/strict";
import InterviewSession from "../models/InterviewSession.js";
import { getInterviewAnalytics } from "../controllers/interviewAnalyticsController.js";

const responseRecorder = () => ({
  statusCode: 200,
  body: null,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

test("interview analytics aggregates only the authenticated user's sessions", async (t) => {
  let query;
  const sessions = [
    { role: "Backend Developer", difficulty: "Medium", overallScore: 8, technicalScore: 9, problemSolvingScore: 8, communicationScore: 7, strengths: ["Clear communication"], weakAreas: ["SQL"], recommendations: ["Practice SQL"], createdAt: new Date("2026-01-01") },
    { role: "Frontend Developer", difficulty: "Hard", overallScore: 6, technicalScore: 7, problemSolvingScore: 6, communicationScore: 5, strengths: ["Clear communication"], weakAreas: ["SQL", "React"], recommendations: ["Practice React"], createdAt: new Date("2026-01-02") },
  ];
  const chain = {
    sort(value) { assert.deepEqual(value, { createdAt: 1 }); return this; },
    select(value) { assert.match(value, /overallScore/); return this; },
    async lean() { return sessions; },
  };
  t.mock.method(InterviewSession, "find", (filter) => { query = filter; return chain; });

  const res = responseRecorder();
  await getInterviewAnalytics({ user: { id: "user-a" } }, res);

  assert.deepEqual(query, { userId: "user-a" });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.summary.totalInterviews, 2);
  assert.equal(res.body.data.summary.averageScore, 7);
  assert.equal(res.body.data.summary.readiness, "Developing");
  assert.equal(res.body.data.skillAverages.technical, 8);
  assert.equal(res.body.data.weakAreas[0].label, "SQL");
  assert.equal(res.body.data.weakAreas[0].count, 2);
  assert.equal(res.body.data.difficultyPerformance.length, 2);
});

test("interview analytics returns an empty baseline when no sessions exist", async (t) => {
  const chain = { sort() { return this; }, select() { return this; }, async lean() { return []; } };
  t.mock.method(InterviewSession, "find", () => chain);
  const res = responseRecorder();
  await getInterviewAnalytics({ user: { id: "user-a" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.summary.totalInterviews, 0);
  assert.equal(res.body.data.summary.readiness, "Not enough data");
  assert.equal(res.body.data.summary.latestScore, null);
});

test("interview analytics rejects unauthenticated requests", async (t) => {
  let queried = false;
  t.mock.method(InterviewSession, "find", () => { queried = true; });
  const res = responseRecorder();
  await getInterviewAnalytics({ user: null }, res);
  assert.equal(res.statusCode, 401);
  assert.equal(queried, false);
});
