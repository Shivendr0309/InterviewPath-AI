import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, default: "", maxlength: 1000 },
  category: { type: String, enum: ["DSA", "DBMS", "OS", "OOP", "System Design", "Behavioral", "Resume", "Interview Process", "Role Skills", "Interview Questions"], required: true },
  priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
  status: { type: String, enum: ["pending", "in_progress", "completed"], default: "pending" },
  source: { type: String, enum: ["company", "resume_gap", "interview_experience", "general"], default: "company" },
  dueDate: { type: Date, default: null },
  completedAt: { type: Date, default: null },
}, { timestamps: true });

const companyPreparationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company", required: true },
  role: { type: String, required: true, trim: true, maxlength: 120 },
  applicationId: { type: mongoose.Schema.Types.ObjectId, ref: "Application", default: null },
  targetDate: { type: Date, default: null },
  tasks: { type: [taskSchema], default: [] },
  sourceExperienceIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "InterviewExperience" }],
}, { timestamps: true });

companyPreparationSchema.index({ userId: 1, companyId: 1, role: 1 }, { unique: true });
const CompanyPreparation = mongoose.model("CompanyPreparation", companyPreparationSchema);
export default CompanyPreparation;
