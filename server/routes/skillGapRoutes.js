import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getSkillGapOptions, getSkillGapReport } from "../controllers/skillGapController.js";

const router = express.Router();
router.use(authMiddleware);
router.get("/roles", getSkillGapOptions);
router.get("/", getSkillGapReport);

export default router;
