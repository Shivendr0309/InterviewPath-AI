import test from "node:test";
import assert from "node:assert/strict";
import { buildPlacementRecommendations } from "../services/placementRecommendations.js";

test("ranks roles using recorded skill evidence and keeps missing skills visible", () => {
  const company = { _id: "c1", name: "Example", industry: "Technology", difficulty: "Medium", popularRoles: ["Full Stack Developer"], topics: {} };
  const result = buildPlacementRecommendations({
    companies: [company], roles: [{ _id: "r1", companyId: "c1", title: "Full Stack Developer", skills: ["React", "Node.js", "SQL"] }],
    resume: { skillsFound: ["React", "Node.js"] }, codingTopics: ["SQL"], readinessScore: 70
  });
  assert.equal(result.recommendations.length, 1);
  assert.deepEqual(result.recommendations[0].matchedSkills, ["React", "Node.js", "SQL"]);
  assert.equal(result.recommendations[0].evidenceCoverage, 100);
});

test("returns no invented recommendations when directory has no roles", () => {
  const result = buildPlacementRecommendations({ companies: [{ _id: "c1", name: "Example", popularRoles: [] }], roles: [] });
  assert.equal(result.recommendations.length, 0);
});

test("includes tracked application and preparation progress", () => {
  const company = { _id: "c1", name: "Example", popularRoles: ["Backend Developer"], topics: {} };
  const result = buildPlacementRecommendations({
    companies: [company], roles: [], applications: [{ _id: "a1", companyName: "Example", role: "Backend Developer", status: "Applied" }],
    companyPlans: [{ companyId: "c1", role: "Backend Developer", tasks: [{ status: "completed" }, { status: "pending" }] }]
  });
  assert.equal(result.recommendations[0].application.status, "Applied");
  assert.equal(result.recommendations[0].preparation.completed, 1);
});
