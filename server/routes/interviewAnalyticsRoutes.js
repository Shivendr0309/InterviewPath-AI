import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getInterviewAnalytics } from "../controllers/interviewAnalyticsController.js";

const router = express.Router();
router.get("/", authMiddleware, getInterviewAnalytics);

export default router;
