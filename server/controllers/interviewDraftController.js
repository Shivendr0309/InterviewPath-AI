import mongoose from "mongoose";
import InterviewDraft from "../models/InterviewDraft.js";
import InterviewQuestion from "../models/InterviewQuestion.js";

const isObjectId = (value) => typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
const safeText = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";

const serializeDraft = (draft) => ({
  id: draft._id.toString(),
  role: draft.role,
  company: draft.company,
  jobDescription: draft.jobDescription,
  candidateContext: draft.candidateContext,
  interviewType: draft.interviewType,
  questionType: draft.questionType,
  difficulty: draft.difficulty,
  activeDifficulty: draft.activeDifficulty,
  experienceLevel: draft.experienceLevel,
  questionCount: draft.questionCount,
  focusAreas: draft.focusAreas,
  questionId: draft.questionId.toString(),
  question: draft.question,
  options: draft.options,
  answer: draft.answer,
  previousQuestions: draft.previousQuestions,
  questionNumber: draft.questionNumber,
  responses: draft.responses.map((item) => ({
    questionId: item.questionId.toString(),
    question: item.question,
    answer: item.answer,
  })),
  lastAnswerFeedback: draft.lastAnswerFeedback,
  updatedAt: draft.updatedAt,
});

const validatePayload = (body) => {
  const questionId = body?.questionId;
  const responses = Array.isArray(body?.responses) ? body.responses : [];
  if (!isObjectId(questionId) || !safeText(body?.role, 120) || !safeText(body?.question, 3000)) {
    return "A valid role and current question are required.";
  }
  if (!Number.isInteger(Number(body.questionCount)) || Number(body.questionCount) < 1 || Number(body.questionCount) > 15) {
    return "Question count must be between 1 and 15.";
  }
  if (!Number.isInteger(Number(body.questionNumber)) || Number(body.questionNumber) < 1 || Number(body.questionNumber) > 15) {
    return "Question number is invalid.";
  }
  if (!Array.isArray(body.options) || body.options.length > 4 || body.options.some((item) => typeof item !== "string" || item.length > 500)) {
    return "Question options are invalid.";
  }
  if (typeof (body.answer ?? "") !== "string" || (body.answer ?? "").length > 10000) {
    return "Answer must be at most 10,000 characters.";
  }
  if (responses.length > 15 || responses.some((item) =>
    !item || !isObjectId(item.questionId) || !safeText(item.question, 3000) ||
    typeof item.answer !== "string" || !item.answer.trim() || item.answer.length > 10000
  )) {
    return "Saved responses are invalid.";
  }
  if (new Set(responses.map((item) => item.questionId)).size !== responses.length) {
    return "Saved responses must have unique question IDs.";
  }
  return null;
};

export const listInterviewDrafts = async (req, res) => {
  try {
    const drafts = await InterviewDraft.find({ userId: req.user.id }).sort({ updatedAt: -1 }).limit(10).lean();
    return res.json({ success: true, drafts: drafts.map((draft) => serializeDraft(draft)) });
  } catch (error) {
    console.error("List interview drafts error:", error);
    return res.status(500).json({ success: false, message: "Unable to load saved interviews." });
  }
};

export const getInterviewDraft = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid interview draft ID." });
    }
    const draft = await InterviewDraft.findOne({ _id: req.params.id, userId: req.user.id });
    if (!draft) return res.status(404).json({ success: false, message: "Saved interview not found or expired." });
    return res.json({ success: true, draft: serializeDraft(draft) });
  } catch (error) {
    console.error("Get interview draft error:", error);
    return res.status(500).json({ success: false, message: "Unable to load this interview." });
  }
};

export const saveInterviewDraft = async (req, res) => {
  try {
    const validationError = validatePayload(req.body);
    if (validationError) return res.status(400).json({ success: false, message: validationError });

    const question = await InterviewQuestion.findOne({ _id: req.body.questionId, userId: req.user.id }).select("_id");
    if (!question) return res.status(404).json({ success: false, message: "Current interview question was not found. Please generate a new question." });

    const responseIds = req.body.responses.map((item) => item.questionId);
    if (responseIds.length) {
      const ownedCount = await InterviewQuestion.countDocuments({ _id: { $in: responseIds }, userId: req.user.id });
      if (ownedCount !== responseIds.length) {
        return res.status(400).json({ success: false, message: "One or more saved answers are invalid." });
      }
    }

    const data = {
      role: safeText(req.body.role, 120),
      company: safeText(req.body.company, 120),
      jobDescription: safeText(req.body.jobDescription, 10000),
      candidateContext: safeText(req.body.candidateContext, 8000),
      interviewType: safeText(req.body.interviewType, 40) || "Technical",
      questionType: safeText(req.body.questionType, 40) || "Descriptive",
      difficulty: safeText(req.body.difficulty, 20) || "Medium",
      activeDifficulty: safeText(req.body.activeDifficulty, 20) || "Medium",
      experienceLevel: safeText(req.body.experienceLevel, 30) || "Fresher",
      questionCount: Number(req.body.questionCount),
      focusAreas: Array.isArray(req.body.focusAreas) ? req.body.focusAreas.filter((item) => typeof item === "string").slice(0, 12) : [],
      questionId: req.body.questionId,
      question: safeText(req.body.question, 3000),
      options: req.body.options,
      answer: req.body.answer ?? "",
      previousQuestions: Array.isArray(req.body.previousQuestions) ? req.body.previousQuestions.filter((item) => typeof item === "string").slice(-15) : [],
      questionNumber: Number(req.body.questionNumber),
      responses: req.body.responses.map((item) => ({ questionId: item.questionId, question: safeText(item.question, 3000), answer: item.answer.trim() })),
      lastAnswerFeedback: req.body.lastAnswerFeedback && typeof req.body.lastAnswerFeedback === "object" ? req.body.lastAnswerFeedback : null,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    };

    let draft;
    if (req.params.id) {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid interview draft ID." });
      draft = await InterviewDraft.findOneAndUpdate(
        { _id: req.params.id, userId: req.user.id },
        { $set: data },
        { new: true, runValidators: true }
      );
      if (!draft) return res.status(404).json({ success: false, message: "Saved interview not found or expired." });
    } else {
      draft = await InterviewDraft.create({ ...data, userId: req.user.id });
    }
    return res.status(200).json({ success: true, draft: serializeDraft(draft) });
  } catch (error) {
    console.error("Save interview draft error:", error);
    return res.status(500).json({ success: false, message: "Unable to save interview progress." });
  }
};

export const deleteInterviewDraft = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid interview draft ID." });
    const deleted = await InterviewDraft.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) return res.status(404).json({ success: false, message: "Saved interview not found." });
    return res.json({ success: true, message: "Saved interview discarded." });
  } catch (error) {
    console.error("Delete interview draft error:", error);
    return res.status(500).json({ success: false, message: "Unable to discard this interview." });
  }
};
