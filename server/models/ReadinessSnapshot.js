import mongoose from "mongoose";

const readinessSnapshotSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  dayKey: { type: String, required: true },
  score: { type: Number, min: 0, max: 100, required: true },
  components: {
    resume: Number,
    coding: Number,
    interviews: Number,
    consistency: Number,
  },
  activity: {
    acceptedSubmissions: Number,
    totalSubmissions: Number,
    interviewSessions: Number,
    completedTasks: Number,
    totalTasks: Number,
  },
}, { timestamps: true });

readinessSnapshotSchema.index({ userId: 1, dayKey: 1 }, { unique: true });
export default mongoose.model("ReadinessSnapshot", readinessSnapshotSchema);
