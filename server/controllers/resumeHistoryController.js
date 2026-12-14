import ResumeAnalysis from "../models/ResumeAnalysis.js";

export const getResumeHistory = async (req, res) => {
  try {
    if (!req.user?.id) return res.status(401).json({ success: false, message: "Unauthorized. Please login again." });
    const history = await ResumeAnalysis.find({ userId: req.user.id })
      .select("fileName atsScore createdAt hasJobDescription jobMatch.score")
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    return res.status(200).json({ success: true, history });
  } catch (error) {
    console.error("Resume history error:", error);
    return res.status(500).json({ success: false, message: "Failed to load resume history." });
  }
};
