import InterviewSession from "../models/InterviewSession.js";

const average = (items, field) => items.length
  ? Math.round((items.reduce((sum, item) => sum + (Number(item[field]) || 0), 0) / items.length) * 10) / 10
  : 0;

const countTerms = (sessions, field) => {
  const counts = new Map();
  sessions.forEach((session) => {
    (Array.isArray(session[field]) ? session[field] : []).forEach((value) => {
      if (typeof value !== "string" || !value.trim()) return;
      const label = value.trim();
      const key = label.toLowerCase();
      const current = counts.get(key);
      counts.set(key, { label: current?.label || label, count: (current?.count || 0) + 1 });
    });
  });
  return [...counts.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)).slice(0, 8);
};

export const getInterviewAnalytics = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ success: false, message: "Unauthorized. Please login again." });
    }

    const sessions = await InterviewSession.find({ userId: req.user.id })
      .sort({ createdAt: 1 })
      .select("role company interviewType difficulty overallScore technicalScore problemSolvingScore communicationScore strengths weakAreas recommendations createdAt")
      .lean();

    const scoredSessions = sessions.filter((session) => Number.isFinite(Number(session.overallScore)));
    const total = sessions.length;
    const overallAverage = average(scoredSessions, "overallScore");
    const scoreTrend = scoredSessions.map((session) => ({
      date: session.createdAt,
      role: session.role,
      score: Number(session.overallScore) || 0,
    }));

    const difficultyMap = new Map();
    scoredSessions.forEach((session) => {
      const difficulty = session.difficulty || "Unspecified";
      const item = difficultyMap.get(difficulty) || { difficulty, sessions: 0, totalScore: 0 };
      item.sessions += 1;
      item.totalScore += Number(session.overallScore) || 0;
      difficultyMap.set(difficulty, item);
    });
    const difficultyPerformance = [...difficultyMap.values()].map((item) => ({
      difficulty: item.difficulty,
      sessions: item.sessions,
      averageScore: Math.round((item.totalScore / item.sessions) * 10) / 10,
    }));

    const recommendations = countTerms(sessions, "recommendations").slice(0, 5).map((item) => item.label);
    const weakAreas = countTerms(sessions, "weakAreas");
    const strengths = countTerms(sessions, "strengths");
    const readiness = total === 0 ? "Not enough data"
      : overallAverage >= 8 ? "Strong"
      : overallAverage >= 6 ? "Developing"
      : "Needs focused practice";

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalInterviews: total,
          averageScore: overallAverage,
          readiness,
          latestScore: scoredSessions.length ? Number(scoredSessions[scoredSessions.length - 1].overallScore) || 0 : null,
        },
        skillAverages: {
          technical: average(scoredSessions, "technicalScore"),
          problemSolving: average(scoredSessions, "problemSolvingScore"),
          communication: average(scoredSessions, "communicationScore"),
        },
        scoreTrend,
        difficultyPerformance,
        strengths,
        weakAreas,
        recommendations,
      },
    });
  } catch (error) {
    console.error("Interview analytics error:", error);
    return res.status(500).json({ success: false, message: "Unable to calculate interview analytics." });
  }
};
