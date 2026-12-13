import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getCompilerHistory, runCompilerCode } from "../controllers/compilerController.js";

const router = express.Router();

router.post("/execute", authMiddleware, runCompilerCode);
router.get("/history", authMiddleware, getCompilerHistory);

export default router;
