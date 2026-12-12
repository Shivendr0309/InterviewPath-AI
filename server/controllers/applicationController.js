import mongoose from "mongoose";
import Application from "../models/Application.js";

const STATUSES = ["saved", "applied", "assessment", "interview", "offer", "rejected", "withdrawn"];
const EDITABLE_FIELDS = [
  "companyName",
  "role",
  "jobDescription",
  "jobUrl",
  "status",
  "appliedAt",
  "deadline",
  "nextAction",
  "nextActionDate",
  "salary",
  "location",
  "notes",
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseOptionalDate = (value, field) => {
  if (value === null || value === "") return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    const error = new Error(`${field} must be a valid date.`);
    error.status = 400;
    throw error;
  }
  return date;
};

const cleanPayload = (body, fields) =>
  Object.fromEntries(fields.filter((field) => body[field] !== undefined).map((field) => [field, body[field]]));

const validatePayload = (payload, { creating = false } = {}) => {
  if (creating && (!String(payload.companyName || "").trim() || !String(payload.role || "").trim())) {
    const error = new Error("Company name and role are required.");
    error.status = 400;
    throw error;
  }
  for (const field of ["companyName", "role"]) {
    if (payload[field] !== undefined && (typeof payload[field] !== "string" || !payload[field].trim())) {
      const error = new Error(`${field} must be a non-empty string.`);
      error.status = 400;
      throw error;
    }
  }
  if (payload.status !== undefined && !STATUSES.includes(payload.status)) {
    const error = new Error("Invalid application status.");
    error.status = 400;
    throw error;
  }
  for (const field of ["appliedAt", "deadline", "nextActionDate"]) {
    if (payload[field] !== undefined) payload[field] = parseOptionalDate(payload[field], field);
  }
  if (payload.jobUrl) {
    try {
      const url = new URL(payload.jobUrl);
      if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid protocol");
    } catch {
      const error = new Error("Job URL must be a valid HTTP or HTTPS URL.");
      error.status = 400;
      throw error;
    }
  }
};

const sendError = (res, error, fallback) => {
  if (error.status) {
    return res.status(error.status).json({ success: false, message: error.message });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ success: false, message: error.message });
  }
  console.error(fallback, error);
  return res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
};

export const createApplication = async (req, res) => {
  try {
    const payload = cleanPayload(req.body || {}, EDITABLE_FIELDS);
    validatePayload(payload, { creating: true });
    if (payload.status === "applied" && !payload.appliedAt) payload.appliedAt = new Date();

    const application = await Application.create({
      ...payload,
      userId: req.user.id,
      timeline: [{
        status: payload.status || "saved",
        date: new Date(),
        notes: "Application created",
      }],
    });

    return res.status(201).json({ success: true, application });
  } catch (error) {
    return sendError(res, error, "Create application error:");
  }
};

export const getApplicationSummary = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const [statusCounts, total, upcomingDeadlines, recentApplications] = await Promise.all([
      Application.aggregate([
        { $match: { userId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Application.countDocuments({ userId }),
      Application.countDocuments({
        userId,
        deadline: { $gte: new Date(), $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
        status: { $nin: ["offer", "rejected", "withdrawn"] },
      }),
      Application.find({ userId }).sort({ updatedAt: -1 }).limit(5)
        .select("companyName role status deadline updatedAt").lean(),
    ]);

    const byStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]));
    statusCounts.forEach(({ _id, count }) => { byStatus[_id] = count; });

    return res.status(200).json({
      success: true,
      summary: {
        total,
        byStatus,
        active: total - byStatus.offer - byStatus.rejected - byStatus.withdrawn,
        upcomingDeadlines,
        recentApplications,
      },
    });
  } catch (error) {
    return sendError(res, error, "Get application summary error:");
  }
};

export const getApplications = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const query = { userId: req.user.id };

    if (req.query.status && req.query.status !== "all") {
      if (!STATUSES.includes(req.query.status)) {
        return res.status(400).json({ success: false, message: "Invalid status filter." });
      }
      query.status = req.query.status;
    }
    if (typeof req.query.search === "string" && req.query.search.trim()) {
      const search = new RegExp(escapeRegex(req.query.search.trim().slice(0, 80)), "i");
      query.$or = [{ companyName: search }, { role: search }, { location: search }];
    }

    const [applications, total] = await Promise.all([
      Application.find(query)
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Application.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      applications,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return sendError(res, error, "Get applications error:");
  }
};

export const getApplicationById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid application ID." });
    }
    const application = await Application.findOne({ _id: req.params.id, userId: req.user.id }).lean();
    if (!application) return res.status(404).json({ success: false, message: "Application not found." });
    return res.status(200).json({ success: true, application });
  } catch (error) {
    return sendError(res, error, "Get application error:");
  }
};

export const updateApplication = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid application ID." });
    }
    const payload = cleanPayload(req.body || {}, EDITABLE_FIELDS);
    if (!Object.keys(payload).length) {
      return res.status(400).json({ success: false, message: "Provide at least one field to update." });
    }
    validatePayload(payload);

    const application = await Application.findOne({ _id: req.params.id, userId: req.user.id });
    if (!application) return res.status(404).json({ success: false, message: "Application not found." });

    const previousStatus = application.status;
    Object.assign(application, payload);
    if (payload.status && payload.status !== previousStatus) {
      if (payload.status === "applied" && !payload.appliedAt && !application.appliedAt) {
        application.appliedAt = new Date();
      }
      application.timeline.push({
        status: payload.status,
        date: new Date(),
        notes: "Status updated",
      });
    }
    await application.save();
    return res.status(200).json({ success: true, application });
  } catch (error) {
    return sendError(res, error, "Update application error:");
  }
};

export const addApplicationTimelineEvent = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid application ID." });
    }
    const { status, date, notes = "" } = req.body || {};
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: "A valid application status is required." });
    }
    if (typeof notes !== "string" || notes.length > 1000) {
      return res.status(400).json({ success: false, message: "Timeline notes must be 1,000 characters or fewer." });
    }
    const eventDate = date ? parseOptionalDate(date, "date") : new Date();
    const application = await Application.findOne({ _id: req.params.id, userId: req.user.id });
    if (!application) return res.status(404).json({ success: false, message: "Application not found." });

    application.timeline.push({ status, date: eventDate, notes: notes.trim() });
    application.status = status;
    if (status === "applied" && !application.appliedAt) application.appliedAt = eventDate;
    await application.save();

    return res.status(201).json({ success: true, application });
  } catch (error) {
    return sendError(res, error, "Add application timeline error:");
  }
};

export const deleteApplication = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid application ID." });
    }
    const application = await Application.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!application) return res.status(404).json({ success: false, message: "Application not found." });
    return res.status(200).json({ success: true, message: "Application deleted successfully." });
  } catch (error) {
    return sendError(res, error, "Delete application error:");
  }
};
