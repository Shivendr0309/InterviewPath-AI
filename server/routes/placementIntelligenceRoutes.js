import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getPlacementIntelligence } from "../controllers/placementIntelligenceController.js";
const router = express.Router();
router.use(authMiddleware);
router.get("/", getPlacementIntelligence);
export default router;
