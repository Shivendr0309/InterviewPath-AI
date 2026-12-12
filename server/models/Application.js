import mongoose from "mongoose";

const timelineSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["saved", "applied", "assessment", "interview", "offer", "rejected", "withdrawn"],
      required: true,
    },
    date: { type: Date, default: Date.now },
    notes: { type: String, trim: true, maxlength: 1000, default: "" },
  },
  { _id: true }
);

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    companyName: { type: String, required: true, trim: true, maxlength: 120 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    jobDescription: { type: String, trim: true, maxlength: 12000, default: "" },
    jobUrl: { type: String, trim: true, maxlength: 2048, default: "" },
    status: {
      type: String,
      enum: ["saved", "applied", "assessment", "interview", "offer", "rejected", "withdrawn"],
      default: "saved",
      index: true,
    },
    appliedAt: { type: Date, default: null },
    deadline: { type: Date, default: null },
    nextAction: { type: String, trim: true, maxlength: 300, default: "" },
    nextActionDate: { type: Date, default: null },
    salary: { type: String, trim: true, maxlength: 100, default: "" },
    location: { type: String, trim: true, maxlength: 160, default: "" },
    notes: { type: String, trim: true, maxlength: 5000, default: "" },
    timeline: { type: [timelineSchema], default: [] },
  },
  { timestamps: true }
);

applicationSchema.index({ userId: 1, updatedAt: -1 });
applicationSchema.index({ userId: 1, status: 1, updatedAt: -1 });
applicationSchema.index({ userId: 1, deadline: 1 });

const Application = mongoose.model("Application", applicationSchema);
export default Application;
