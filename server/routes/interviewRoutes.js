import express from "express";
import { getInterviewHistory } from "../controllers/interviewHistoryController.js";

import {
  startInterview,
  evaluateAnswer,
  finalEvaluation,
} from "../controllers/interviewController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/history", authMiddleware, getInterviewHistory);

router.post("/start", authMiddleware, startInterview);

router.post("/evaluate", authMiddleware, evaluateAnswer);

router.post(
  "/final-evaluation",
  authMiddleware,
  finalEvaluation
);

export default router;