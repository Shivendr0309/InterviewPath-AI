import test from "node:test";
import assert from "node:assert/strict";
import { buildCompanyPreparationTasks } from "../services/companyPreparation.js";

test("builds company, role, resume-gap and experience tasks", () => {
  const tasks = buildCompanyPreparationTasks({
    name: "Acme", topics: { DSA: ["Arrays", "Trees"], DBMS: ["Joins"] },
    interviewRounds: [{ name: "Technical", description: "Core CS and coding" }],
    behavioralQuestions: ["Tell me about a challenge you solved"],
  }, "Full Stack Developer", ["Docker", "System Design"], [{ experience: "The interviewer asked me to explain API authentication and database indexing in detail." }]);
  assert.ok(tasks.some((task) => task.title === "Revise Arrays"));
  assert.ok(tasks.some((task) => task.title.includes("React")));
  assert.ok(tasks.some((task) => task.title.includes("Docker")));
  assert.ok(tasks.some((task) => task.title.includes("community interview insight")));
  assert.ok(tasks.some((task) => task.category === "Behavioral"));
  assert.ok(tasks.some((task) => task.category === "Interview Questions" && task.title.includes("Explain Arrays")));
  assert.ok(tasks.length <= 60);
});

test("deduplicates tasks and tolerates missing optional company data", () => {
  const tasks = buildCompanyPreparationTasks({ name: "Acme" }, "SDE", [], []);
  assert.ok(tasks.length > 0);
  assert.equal(new Set(tasks.map((task) => task.title.toLowerCase())).size, tasks.length);
});
