const normalize = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9+#. ]/g, " ").replace(/\s+/g, " ").trim();
const unique = (values) => [...new Set((values || []).filter(Boolean).map((value) => String(value).trim()))];

export function buildPlacementRecommendations({ companies = [], roles = [], resume, codingTopics = [], interviewWeakAreas = [], companyPlans = [], applications = [], readinessScore = 0 }) {
  const resumeEvidence = unique([...(resume?.skillsFound || []), ...(resume?.skills?.matched || []), ...(resume?.skills?.partial || [])]);
  const evidence = unique([...resumeEvidence, ...codingTopics, ...companyPlans.flatMap((plan) => (plan.tasks || []).filter((task) => task.status === "completed").map((task) => task.title))]);
  const evidenceText = normalize(evidence.join(" "));
  const gaps = unique([...(resume?.missingKeywords || []), ...(resume?.skills?.missing || []), ...interviewWeakAreas]);
  const scoreRole = (role, company) => {
    const required = unique([...(role.skills || []), ...Object.values(company.topics || {}).flat()]);
    const matched = required.filter((skill) => evidenceText.includes(normalize(skill)));
    const missing = required.filter((skill) => !evidenceText.includes(normalize(skill)));
    const gapHits = missing.filter((skill) => gaps.some((gap) => normalize(gap).includes(normalize(skill)) || normalize(skill).includes(normalize(gap))));
    const evidenceScore = required.length ? Math.round(matched.length / required.length * 100) : 0;
    const dataCoverage = required.length ? 100 : 0;
    const fitScore = Math.round(evidenceScore * 0.85 + (dataCoverage ? Math.min(15, Math.round(readinessScore * 0.15)) : 0));
    const application = applications.find((item) => item.companyName?.toLowerCase() === company.name.toLowerCase() && item.role?.toLowerCase() === role.title.toLowerCase());
    const plan = companyPlans.find((item) => String(item.companyId) === String(company._id) && item.role?.toLowerCase() === role.title.toLowerCase());
    return {
      companyId: String(company._id), company: company.name, industry: company.industry, difficulty: company.difficulty,
      roleId: role._id ? String(role._id) : null, role: role.title, score: fitScore, evidenceCoverage: evidenceScore,
      requiredSkills: required.length, matchedSkills: matched, missingSkills: missing, resumeGapHits: gapHits,
      application: application ? { id: String(application._id), status: application.status } : null,
      preparation: plan ? { id: String(plan._id), completed: (plan.tasks || []).filter((task) => task.status === "completed").length, total: (plan.tasks || []).length } : null,
      nextAction: missing.length ? "Build evidence for " + missing.slice(0, 3).join(", ") : "Review company interview rounds and apply when a suitable opening is verified."
    };
  };
  const roleRecommendations = [];
  for (const company of companies) {
    const companyRoles = unique([...(company.popularRoles || []), ...roles.filter((role) => String(role.companyId) === String(company._id)).map((role) => role.title)]);
    for (const title of companyRoles) {
      const role = roles.find((item) => String(item.companyId) === String(company._id) && item.title.toLowerCase() === title.toLowerCase()) || { title, skills: [] };
      roleRecommendations.push(scoreRole(role, company));
    }
  }
  roleRecommendations.sort((a, b) => b.score - a.score || b.evidenceCoverage - a.evidenceCoverage || a.company.localeCompare(b.company));
  return {
    generatedAt: new Date().toISOString(),
    summary: { recommendations: roleRecommendations.length, companies: new Set(roleRecommendations.map((item) => item.companyId)).size, readinessScore, evidenceItems: evidence.length },
    recommendations: roleRecommendations.slice(0, 30),
    disclaimer: "Match score reflects evidence coverage in your saved InterviewPath activity and a small readiness contribution. It is not a hiring probability, job-opening confirmation, or measure of your full ability. Company and role data comes from the platform directory; verify live vacancies on official career pages."
  };
}
