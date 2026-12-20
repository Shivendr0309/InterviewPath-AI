import mongoose from "mongoose";

const draftResponseSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewQuestion", required: true },
    question: { type: String, required: true, maxlength: 3000 },
    answer: { type: String, required: true, maxlength: 10000 },
  },
  { _id: false }
);

const interviewDraftSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, required: true, maxlength: 120 },
    company: { type: String, default: "", maxlength: 120 },
    jobDescription: { type: String, default: "", maxlength: 10000 },
    candidateContext: { type: String, default: "", maxlength: 8000 },
    interviewType: { type: String, default: "Technical" },
    questionType: { type: String, default: "Descriptive" },
    difficulty: { type: String, default: "Medium" },
    activeDifficulty: { type: String, default: "Medium" },
    experienceLevel: { type: String, default: "Fresher" },
    questionCount: { type: Number, default: 5, min: 1, max: 15 },
    focusAreas: { type: [String], default: [] },
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewQuestion", required: true },
    question: { type: String, required: true, maxlength: 3000 },
    options: { type: [String], default: [] },
    answer: { type: String, default: "", maxlength: 10000 },
    previousQuestions: { type: [String], default: [] },
    questionNumber: { type: Number, default: 1, min: 1, max: 15 },
    responses: { type: [draftResponseSchema], default: [] },
    lastAnswerFeedback: { type: mongoose.Schema.Types.Mixed, default: null },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true }
);

interviewDraftSchema.index({ userId: 1, updatedAt: -1 });

export default mongoose.model("InterviewDraft", interviewDraftSchema);
