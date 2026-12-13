import mongoose from "mongoose";
import Company from "../models/Company.js";
import ResumeAnalysis from "../models/ResumeAnalysis.js";
import Application from "../models/Application.js";
import InterviewExperience from "../models/InterviewExperience.js";
import CompanyPreparation from "../models/CompanyPreparation.js";
import { buildCompanyPreparationTasks } from "../services/companyPreparation.js";

export const getCompanyPreparation = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.companyId)) return res.status(400).json({ success: false, message: "Invalid company id." });
    const userId = req.user.id;
    const company = await Company.findById(req.params.companyId).lean();
    if (!company) return res.status(404).json({ success: false, message: "Company not found." });
    const role = String(req.query.role || "").trim();
    const filter = { userId, companyId: company._id };
    if (role) filter.role = role;
    const [plans, resume, experiences, applications] = await Promise.all([
      CompanyPreparation.find(filter).sort({ updatedAt: -1 }).limit(20).lean(),
      ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 }).lean(),
      InterviewExperience.find({ companyId: company._id, status: "approved" }).select("title experience difficulty interviewDate roleId").populate("roleId", "title").sort({ createdAt: -1 }).limit(10).lean(),
      Application.find({ userId, companyName: { $regex: `^${company.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" } }).select("companyName role status deadline nextAction").sort({ updatedAt: -1 }).limit(20).lean(),
    ]);
    return res.json({ success: true, data: {
      company: { id: String(company._id), name: company.name, roles: company.popularRoles || [], topics: company.topics || {}, interviewRounds: company.interviewRounds || [], behavioralQuestions: company.behavioralQuestions || [] },
      plans: plans.map((plan) => ({ ...plan, id: String(plan._id), tasks: plan.tasks.map((task) => ({ ...task, id: String(task._id) })) })),
      resumeGaps: [...new Set([...(resume?.missingKeywords || []), ...(resume?.skills?.missing || [])])].slice(0, 12),
      experiences: experiences.map((item) => ({ id: String(item._id), title: item.title, experience: item.experience, difficulty: item.difficulty, interviewDate: item.interviewDate, role: item.roleId?.title || "" })),
      applications: applications.map((item) => ({ id: String(item._id), companyName: item.companyName, role: item.role, status: item.status, deadline: item.deadline, nextAction: item.nextAction })),
    } });
  } catch (error) {
    console.error("Get company preparation error:", error);
    return res.status(500).json({ success: false, message: "Unable to load company preparation." });
  }
};

export const createCompanyPreparation = async (req, res) => {
  try {
    const { companyId, role, targetDate, applicationId } = req.body;
    if (!mongoose.isValidObjectId(companyId) || !String(role || "").trim()) return res.status(400).json({ success: false, message: "A valid company and target role are required." });
    const company = await Company.findById(companyId).lean();
    if (!company) return res.status(404).json({ success: false, message: "Company not found." });
    const normalizedRole = String(role).trim().slice(0, 120);
    const userId = req.user.id;
    let linkedApplication = null;
    if (applicationId) {
      if (!mongoose.isValidObjectId(applicationId)) return res.status(400).json({ success: false, message: "Invalid application id." });
      linkedApplication = await Application.findOne({ _id: applicationId, userId });
      if (!linkedApplication) return res.status(404).json({ success: false, message: "Application not found for this account." });
      if (linkedApplication.companyName.toLowerCase() !== company.name.toLowerCase()) return res.status(400).json({ success: false, message: "The selected application belongs to a different company." });
    }
    const [resume, experiences] = await Promise.all([
      ResumeAnalysis.findOne({ userId }).sort({ createdAt: -1 }).lean(),
      InterviewExperience.find({ companyId: company._id, status: "approved" }).select("experience").sort({ createdAt: -1 }).limit(10).lean(),
    ]);
    const resumeGaps = [...new Set([...(resume?.missingKeywords || []), ...(resume?.skills?.missing || [])])];
    const tasks = buildCompanyPreparationTasks(company, normalizedRole, resumeGaps, experiences);
    let plan = await CompanyPreparation.findOne({ userId, companyId: company._id, role: normalizedRole });
    if (plan) {
      const existingTitles = new Set(plan.tasks.map((task) => task.title.toLowerCase()));
      tasks.filter((task) => !existingTitles.has(task.title.toLowerCase())).forEach((task) => plan.tasks.push(task));
      plan.targetDate = targetDate || null;
      plan.applicationId = linkedApplication?._id || null;
      plan.sourceExperienceIds = experiences.map((item) => item._id);
      await plan.save();
    } else {
      plan = await CompanyPreparation.create({
        userId, companyId: company._id, role: normalizedRole, targetDate: targetDate || null,
        applicationId: linkedApplication?._id || null, tasks,
        sourceExperienceIds: experiences.map((item) => item._id),
      });
    }
    return res.status(201).json({ success: true, message: "Company preparation plan is ready.", data: { ...plan.toObject(), id: String(plan._id), tasks: plan.tasks.map((task) => ({ ...task.toObject(), id: String(task._id) })) } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "A plan for this company and role already exists. Refresh to continue it." });
    console.error("Create company preparation error:", error);
    return res.status(500).json({ success: false, message: "Unable to create company preparation plan." });
  }
};

export const updateCompanyPreparationTask = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "in_progress", "completed"].includes(status)) return res.status(400).json({ success: false, message: "Invalid task status." });
    if (!mongoose.isValidObjectId(req.params.planId) || !mongoose.isValidObjectId(req.params.taskId)) return res.status(400).json({ success: false, message: "Invalid plan or task id." });
    const plan = await CompanyPreparation.findOne({ _id: req.params.planId, userId: req.user.id });
    if (!plan) return res.status(404).json({ success: false, message: "Preparation plan not found." });
    const task = plan.tasks.id(req.params.taskId);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    task.status = status;
    task.completedAt = status === "completed" ? new Date() : null;
    await plan.save();
    return res.json({ success: true, message: "Preparation task updated.", data: { id: String(task._id), status: task.status, completedAt: task.completedAt } });
  } catch (error) {
    console.error("Update company preparation task error:", error);
    return res.status(500).json({ success: false, message: "Unable to update preparation task." });
  }
};
