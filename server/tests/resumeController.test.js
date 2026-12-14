import test from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { analyzeResume, ai } from "../controllers/resumeController.js";
import ResumeAnalysis from "../models/ResumeAnalysis.js";

const makeDocx = (xml) => {
  const name = Buffer.from("word/document.xml");
  const data = deflateRawSync(Buffer.from(xml));
  const local = Buffer.alloc(30 + name.length);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(8, 8);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(Buffer.byteLength(xml), 22);
  local.writeUInt16LE(name.length, 26);
  name.copy(local, 30);
  const central = Buffer.alloc(46 + name.length);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(8, 10);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(Buffer.byteLength(xml), 24);
  central.writeUInt16LE(name.length, 28);
  name.copy(central, 46);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(1, 8);
  eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(central.length, 12);
  eocd.writeUInt32LE(local.length + data.length, 16);
  return Buffer.concat([local, data, central, eocd]);
};

const responseRecorder = () => ({
  statusCode: 200,
  body: null,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

const validAnalysis = {
  atsScore: 82,
  scoreBreakdown: { keywords: 80, skills: 85, experience: 75, formatting: 90, sections: 80 },
  skills: { matched: ["React"], missing: ["Docker"], partial: [] },
  skillsFound: ["React"],
  missingKeywords: ["Docker"],
  strengths: ["Clear project details"],
  improvements: ["Add deployment details"],
  suggestions: ["Clarify project impact"],
  sections: [{ name: "Projects", status: "Strong", score: 85, feedback: "Relevant project work", recommendations: ["Keep the project details concise"] }],
  rewrittenBulletPoints: [{ original: "Built React applications", improved: "Developed React applications", reason: "Uses a stronger verb" }],
  actionPlan: ["Add deployment details"],
  jobMatch: { score: 75, matchedKeywords: ["React"], missingKeywords: ["Docker"], summary: "Partial fit", requirementBreakdown: [{ requirement: "React", priority: "Required", status: "Matched", evidence: "Built React applications" }] },
};

test("analyzes DOCX, validates rewrite evidence, and persists a normalized result", async (t) => {
  const generated = [];
  t.mock.method(ai.models, "generateContent", async () => ({ text: JSON.stringify(validAnalysis) }));
  t.mock.method(ResumeAnalysis, "create", async (document) => {
    generated.push(document);
    return { _id: "analysis-test-id" };
  });
  const req = {
    user: { id: "user-test-id" },
    body: { jobDescription: "Required: React and Docker" },
    file: {
      buffer: makeDocx('<w:document xmlns:w="urn:w"><w:body><w:p><w:r><w:t>Built React applications</w:t></w:r></w:p></w:body></w:document>'),
      mimetype: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      originalname: "resume.docx",
    },
  };
  const res = responseRecorder();
  await analyzeResume(req, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.analysisId, "analysis-test-id");
  assert.equal(res.body.analysis.jobMatch.requirementBreakdown[0].requirement, "React");
  assert.equal(res.body.analysis.rewrittenBulletPoints.length, 1);
  assert.equal(generated.length, 1);
  assert.equal(generated[0].userId, "user-test-id");
  assert.equal(generated[0].fileName, "resume.docx");
  assert.equal(generated[0].hasJobDescription, true);
});

test("rejects unauthenticated resume analysis before processing the file", async () => {
  const res = responseRecorder();
  await analyzeResume({ user: null, body: {}, file: null }, res);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.success, false);
});

test("rejects unsupported file types", async () => {
  const res = responseRecorder();
  await analyzeResume({
    user: { id: "user-test-id" }, body: {},
    file: { mimetype: "text/plain", originalname: "resume.txt", buffer: Buffer.from("hello") },
  }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /PDF or DOCX/);
});

test("rejects empty or unreadable DOCX text before calling the AI service", async () => {
  const res = responseRecorder();
  await analyzeResume({
    user: { id: "user-test-id" }, body: {},
    file: {
      buffer: makeDocx('<w:document xmlns:w="urn:w"><w:body/></w:document>'),
      mimetype: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      originalname: "empty.docx",
    },
  }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /Could not extract text/);
});

test("rejects oversized job descriptions before calling the AI service", async () => {
  const res = responseRecorder();
  await analyzeResume({
    user: { id: "user-test-id" },
    body: { jobDescription: "x".repeat(12001) },
    file: {
      buffer: makeDocx('<w:document xmlns:w="urn:w"><w:body><w:p><w:r><w:t>Resume text</w:t></w:r></w:p></w:body></w:document>'),
      mimetype: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      originalname: "resume.docx",
    },
  }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /12,000/);
});
