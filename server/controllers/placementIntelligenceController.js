import ResumeAnalysis from "../models/ResumeAnalysis.js";
import InterviewSession from "../models/InterviewSession.js";
import StudyPlan from "../models/StudyPlan.js";
import Submission from "../models/Submission.js";
import Application from "../models/Application.js";

const unique = (values) => [...new Set(values.filter(Boolean))];

export const getPlacementIntelligence = async (req, res) => {
  try {
    const userId = req.user.id;
    const [resume, interviews, plans, submissions, applications] = await Promise.all([
      ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 }).lean(),
      InterviewSession.find({ userId }).sort({ createdAt: -1 }).limit(20).lean(),
      StudyPlan.find({ userId }).sort({ updatedAt: -1 }).limit(20).lean(),
      Submission.find({ userId }).populate("problemId", "topic difficulty").sort({ createdAt: -1 }).limit(500).lean(),
      Application.find({ userId }).select("status deadline nextAction nextActionDate companyName role").lean(),
    ]);

    const accepted = submissions.filter((item) => item.passed).length;
    const acceptanceRate = submissions.length ? Math.round((accepted / submissions.length) * 100) : 0;
    const completedTasks = plans.reduce((sum, plan) => sum + (plan.completedTasks?.length || 0), 0);
    const totalTasks = plans.reduce((sum, plan) => sum + (plan.plan || []).reduce((n, day) => n + (day.tasks?.length || 0), 0), 0);
    const studyProgress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const averageInterview = interviews.length
      ? Math.round((interviews.reduce((sum, item) => sum + (Number(item.overallScore) || 0), 0) / interviews.length) * 10)
      : 0;

    const resumeScore = Number(resume?.atsScore) || 0;
    const codingScore = Math.min(100, Math.round(acceptanceRate * 0.7 + Math.min(30, accepted * 3)));
    const interviewScore = averageInterview;
    const studyScore = studyProgress;
    const readinessScore = Math.round(
      (resumeScore * 0.3) + (codingScore * 0.3) + (interviewScore * 0.3) + (studyScore * 0.1)
    );

    const topicStats = {};
    submissions.forEach((item) => {
      const topic = item.problemId?.topic || "Uncategorized";
      if (!topicStats[topic]) topicStats[topic] = { attempts: 0, accepted: 0 };
      topicStats[topic].attempts += 1;
      if (item.passed) topicStats[topic].accepted += 1;
    });
    const weakTopics = Object.entries(topicStats)
      .filter(([, stats]) => stats.attempts >= 2 && stats.accepted / stats.attempts < 0.5)
      .map(([topic, stats]) => ({ topic, attempts: stats.attempts, acceptanceRate: Math.round(stats.accepted / stats.attempts * 100) }))
      .sort((a, b) => a.acceptanceRate - b.acceptanceRate)
      .slice(0, 5);

    const weakInterviewAreas = unique(interviews.flatMap((item) => item.weakAreas || [])).slice(0, 8);
    const missingKeywords = unique(resume?.missingKeywords || resume?.skills?.missing || []).slice(0, 10);
    const missions = [];
    if (!resume || resumeScore < 70) missions.push({ id: "resume", title: "Improve your resume signal", detail: resume ? "Review the latest ATS feedback and address the highest-impact suggestions." : "Run your first resume analysis to establish an ATS baseline.", action: "Analyze resume", href: "/resume-analyzer", priority: "High" });
    if (!submissions.length || acceptanceRate < 60) missions.push({ id: "coding", title: "Complete a focused coding session", detail: weakTopics.length ? `Start with ${weakTopics[0].topic}; your recent acceptance rate there is ${weakTopics[0].acceptanceRate}%.` : "Solve two problems and submit both to build a measurable coding baseline.", action: "Practice coding", href: "/coding-practice", priority: "High" });
    if (!interviews.length || averageInterview < 70) missions.push({ id: "interview", title: "Run an interview simulation", detail: weakInterviewAreas.length ? `Practice these areas: ${weakInterviewAreas.slice(0, 3).join(", ")}.` : "Complete a mock interview to identify communication and technical gaps.", action: "Start mock interview", href: "/mock-interview", priority: "High" });
    if (!plans.length || studyProgress < 60) missions.push({ id: "study", title: "Make progress on a study plan", detail: plans.length ? `Your saved plans are ${studyProgress}% complete. Finish one pending task today.` : "Create a short study plan for your highest-priority placement skill.", action: "Open study planner", href: "/study-planner", priority: "Medium" });
    if (missingKeywords.length) missions.push({ id: "skills", title: "Close a resume skill gap", detail: `Review and evidence these missing keywords: ${missingKeywords.slice(0, 4).join(", ")}.`, action: "Review resume gaps", href: "/resume-analyzer", priority: "Medium" });

    const upcoming = applications.filter((item) => item.deadline && new Date(item.deadline) >= new Date())
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 4)
      .map(({ companyName, role, deadline, nextAction, nextActionDate }) => ({ companyName, role, deadline, nextAction, nextActionDate }));

    res.json({
      success: true,
      data: {
        score: readinessScore,
        level: readinessScore >= 80 ? "Strong" : readinessScore >= 60 ? "Developing" : "Needs focus",
        components: {
          resume: { score: resumeScore, weight: 30, available: Boolean(resume), label: "Latest ATS score" },
          coding: { score: codingScore, weight: 30, available: submissions.length > 0, label: "Submission performance", accepted, total: submissions.length, acceptanceRate },
          interviews: { score: interviewScore, weight: 30, available: interviews.length > 0, label: "Average mock interview score", sessions: interviews.length },
          consistency: { score: studyScore, weight: 10, available: totalTasks > 0, label: "Study plan completion", completedTasks, totalTasks },
        },
        gaps: { missingKeywords, weakInterviewAreas, weakTopics },
        missions: missions.slice(0, 5),
        upcoming,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Placement intelligence error:", error);
    res.status(500).json({ success: false, message: "Unable to calculate placement readiness right now." });
  }
};
