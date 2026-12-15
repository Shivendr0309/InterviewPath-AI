import InterviewSession from "../models/InterviewSession.js";

export const getInterviewHistory = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login again.",
      });
    }

    const sessions = await InterviewSession.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(25)
      .select(
        "role company interviewType questionType difficulty experienceLevel questionCount focusAreas overallScore technicalScore problemSolvingScore communicationScore strengths weakAreas recommendations questionFeedback overallFeedback responses createdAt"
      )
      .lean();

    return res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    console.error("Interview history error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load interview history.",
    });
  }
};
