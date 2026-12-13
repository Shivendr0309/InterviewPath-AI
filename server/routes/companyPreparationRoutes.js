import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getCompanyPreparation, createCompanyPreparation, updateCompanyPreparationTask } from "../controllers/companyPreparationController.js";

const router = express.Router();
router.use(authMiddleware);
router.get("/:companyId", getCompanyPreparation);
router.post("/", createCompanyPreparation);
router.patch("/:planId/tasks/:taskId", updateCompanyPreparationTask);
export default router;
