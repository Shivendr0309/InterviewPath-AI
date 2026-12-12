import mongoose from "mongoose";

const placementMissionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  missionId: { type: String, required: true },
  title: { type: String, required: true },
  detail: { type: String, default: "" },
  action: { type: String, default: "" },
  href: { type: String, default: "/dashboard" },
  priority: { type: String, enum: ["High", "Medium", "Low"], default: "Medium" },
  status: { type: String, enum: ["pending", "completed", "skipped"], default: "pending" },
  completedAt: { type: Date, default: null },
  dayKey: { type: String, required: true },
}, { timestamps: true });

placementMissionSchema.index({ userId: 1, dayKey: 1, missionId: 1 }, { unique: true });
export default mongoose.model("PlacementMission", placementMissionSchema);
