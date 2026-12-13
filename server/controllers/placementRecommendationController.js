import Company from "../models/Company.js";
import Role from "../models/Role.js";
import ResumeAnalysis from "../models/ResumeAnalysis.js";
import Submission from "../models/Submission.js";
import InterviewSession from "../models/InterviewSession.js";
import CompanyPreparation from "../models/CompanyPreparation.js";
import Application from "../models/Application.js";
import ReadinessSnapshot from "../models/ReadinessSnapshot.js";
import { buildPlacementRecommendations } from "../services/placementRecommendations.js";

export const getPlacementRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;
    const [companies, roles, resume, submissions, interviews, plans, applications, snapshot] = await Promise.all([
      Company.find().sort({ name: 1 }).lean(),
      Role.find().lean(),
      ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 }).lean(),
      Submission.find({ userId }).populate("problemId", "topic").sort({ createdAt: -1 }).limit(300).lean(),
      InterviewSession.find({ userId }).sort({ createdAt: -1 }).limit(20).lean(),
      CompanyPreparation.find({ userId }).lean(),
      Application.find({ userId }).select("companyName role status").lean(),
      ReadinessSnapshot.findOne({ userId }).sort({ dayKey: -1 }).lean(),
    ]);
    const data = buildPlacementRecommendations({
      companies, roles, resume,
      codingTopics: submissions.map((item) => item.problemId?.topic).filter(Boolean),
      interviewWeakAreas: interviews.flatMap((item) => item.weakAreas || []),
      companyPlans: plans, applications,
      readinessScore: snapshot?.score || 0,
    });
    return res.json({ success: true, data });
  } catch (error) {
    console.error("Placement recommendation error:", error);
    return res.status(500).json({ success: false, message: "Unable to generate placement recommendations." });
  }
};
