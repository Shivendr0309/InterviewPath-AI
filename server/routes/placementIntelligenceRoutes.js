import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  getPlacementIntelligence,
  updatePlacementMission,
  askPlacementAssistant,
  getPreparationHistory,
  getPlacementAnalytics,
} from "../controllers/placementIntelligenceController.js";

const router = express.Router();
router.use(authMiddleware);
router.get("/", getPlacementIntelligence);
router.get("/history", getPreparationHistory);
router.get("/analytics", getPlacementAnalytics);
router.patch("/missions/:missionId", updatePlacementMission);
router.post("/assistant", askPlacementAssistant);

export default router;
