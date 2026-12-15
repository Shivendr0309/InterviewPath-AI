import test from "node:test";
import assert from "node:assert/strict";
import InterviewSession from "../models/InterviewSession.js";
import { getInterviewHistory } from "../controllers/interviewHistoryController.js";

const responseRecorder = () => ({
  statusCode: 200,
  body: null,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

test("interview history is scoped to the authenticated user and returns newest sessions", async (t) => {
  let query;
  const chain = {
    sort(value) { assert.deepEqual(value, { createdAt: -1 }); return this; },
    limit(value) { assert.equal(value, 25); return this; },
    select(value) { assert.match(value, /overallScore/); return this; },
    async lean() { return [{ _id: "session-1", role: "Software Engineer" }]; },
  };
  t.mock.method(InterviewSession, "find", (filter) => { query = filter; return chain; });

  const res = responseRecorder();
  await getInterviewHistory({ user: { id: "user-a" } }, res);

  assert.deepEqual(query, { userId: "user-a" });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.count, 1);
  assert.equal(res.body.sessions[0]._id, "session-1");
});

test("interview history rejects unauthenticated requests", async (t) => {
  let queried = false;
  t.mock.method(InterviewSession, "find", () => { queried = true; });
  const res = responseRecorder();

  await getInterviewHistory({ user: null }, res);

  assert.equal(res.statusCode, 401);
  assert.equal(queried, false);
});
