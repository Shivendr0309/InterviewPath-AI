import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  addApplicationTimelineEvent,
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplicationSummary,
  getApplications,
  updateApplication,
} from "../controllers/applicationController.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/summary", getApplicationSummary);
router.get("/", getApplications);
router.post("/", createApplication);
router.get("/:id", getApplicationById);
router.patch("/:id", updateApplication);
router.post("/:id/timeline", addApplicationTimelineEvent);
router.delete("/:id", deleteApplication);

export default router;
