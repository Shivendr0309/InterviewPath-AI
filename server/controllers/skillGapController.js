import ResumeAnalysis from "../models/ResumeAnalysis.js";
import Submission from "../models/Submission.js";
import InterviewSession from "../models/InterviewSession.js";
import CompanyPreparation from "../models/CompanyPreparation.js";
import { buildSkillGapReport, getSupportedSkillGapRoles } from "../services/skillGapAnalyzer.js";

export const getSkillGapOptions = async (req, res) => {
  return res.json({ success: true, roles: getSupportedSkillGapRoles() });
};

export const getSkillGapReport = async (req, res) => {
  try {
    const targetRole = String(req.query.targetRole || "Full Stack Developer").trim();
    const userId = req.user.id;
    const [resume, submissions, interviews, companyPlans] = await Promise.all([
      ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 }).lean(),
      Submission.find({ userId, passed: true, mode: "submit" }).populate("problemId", "topic").sort({ createdAt: -1 }).limit(300).lean(),
      InterviewSession.find({ userId }).sort({ createdAt: -1 }).limit(20).lean(),
      CompanyPreparation.find({ userId }).select("tasks").sort({ updatedAt: -1 }).limit(10).lean(),
    ]);
    const codingTopics = [...new Set(submissions.map((item) => item.problemId?.topic).filter(Boolean))];
    const interviewWeakAreas = [...new Set(interviews.flatMap((item) => item.weakAreas || []).filter(Boolean))];
    const companyTasks = companyPlans.flatMap((plan) => (plan.tasks || []).map((task) => task.title));
    const report = buildSkillGapReport({ targetRole, resume, codingTopics, interviewWeakAreas, companyTasks });
    return res.json({ success: true, data: report });
  } catch (error) {
    if (error.message === "Unsupported target role.") return res.status(400).json({ success: false, message: error.message });
    console.error("Skill gap analysis error:", error);
    return res.status(500).json({ success: false, message: "Unable to build your skill gap report right now." });
  }
};
