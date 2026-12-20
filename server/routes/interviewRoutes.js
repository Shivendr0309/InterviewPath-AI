import express from "express";
import { getInterviewHistory } from "../controllers/interviewHistoryController.js";
import { getInterviewAnalytics } from "../controllers/interviewAnalyticsController.js";

import {
  startInterview,
  evaluateAnswer,
  finalEvaluation,
} from "../controllers/interviewController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { listInterviewDrafts, getInterviewDraft, saveInterviewDraft, deleteInterviewDraft } from "../controllers/interviewDraftController.js";

const router = express.Router();

router.get("/history", authMiddleware, getInterviewHistory);
router.get("/drafts", authMiddleware, listInterviewDrafts);
router.get("/drafts/:id", authMiddleware, getInterviewDraft);
router.post("/drafts", authMiddleware, saveInterviewDraft);
router.patch("/drafts/:id", authMiddleware, saveInterviewDraft);
router.delete("/drafts/:id", authMiddleware, deleteInterviewDraft);
router.get("/analytics", authMiddleware, getInterviewAnalytics);

router.post("/start", authMiddleware, startInterview);

router.post("/evaluate", authMiddleware, evaluateAnswer);

router.post(
  "/final-evaluation",
  authMiddleware,
  finalEvaluation
);

export default router;