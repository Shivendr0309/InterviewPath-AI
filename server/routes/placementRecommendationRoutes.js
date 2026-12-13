import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getPlacementRecommendations } from "../controllers/placementRecommendationController.js";

const router = express.Router();
router.use(authMiddleware);
router.get("/", getPlacementRecommendations);
export default router;
