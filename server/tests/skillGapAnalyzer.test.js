import test from "node:test";
import assert from "node:assert/strict";
import { buildSkillGapReport, getSupportedSkillGapRoles } from "../services/skillGapAnalyzer.js";

test("exposes supported target roles", () => {
  const roles = getSupportedSkillGapRoles();
  assert.ok(roles.some((role) => role.name === "Full Stack Developer"));
  assert.ok(roles.some((role) => role.name === "Data Analyst"));
});

test("matches resume skills and coding evidence for full stack role", () => {
  const report = buildSkillGapReport({
    targetRole: "Full Stack Developer",
    resume: { skillsFound: ["JavaScript", "React", "Node.js", "Express.js", "MongoDB", "Git"] },
    codingTopics: ["Arrays", "Trees"],
  });
  assert.equal(report.evidencedCount, 6);
  assert.ok(report.skills.find((skill) => skill.name === "React").status === "evidenced");
  assert.ok(report.learningPath.some((item) => item.skill === "SQL"));
});

test("flags resume analysis gaps separately from skills not evidenced", () => {
  const report = buildSkillGapReport({
    targetRole: "Backend Developer",
    resume: { skillsFound: ["Node.js"], missingKeywords: ["System Design"] },
  });
  assert.equal(report.skills.find((skill) => skill.name === "System Design").status, "resume_gap");
  assert.equal(report.skills.find((skill) => skill.name === "Caching").status, "not_evidenced");
});

test("does not overstate an empty profile and explains evidence limitation", () => {
  const report = buildSkillGapReport({ targetRole: "Software Engineer" });
  assert.equal(report.score, 0);
  assert.equal(report.evidencedCount, 0);
  assert.match(report.disclaimer, /not a validated measure/i);
});

test("rejects unsupported roles", () => {
  assert.throws(() => buildSkillGapReport({ targetRole: "Astronaut" }), /Unsupported target role/);
});
