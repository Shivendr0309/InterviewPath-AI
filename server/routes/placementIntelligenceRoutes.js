import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  getPlacementIntelligence,
  updatePlacementMission,
  askPlacementAssistant,
} from "../controllers/placementIntelligenceController.js";

const router = express.Router();
router.use(authMiddleware);
router.get("/", getPlacementIntelligence);
router.patch("/missions/:missionId", updatePlacementMission);
router.post("/assistant", askPlacementAssistant);

export default router;
