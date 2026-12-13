import mongoose from "mongoose";

const codeExecutionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  language: { type: String, required: true },
  code: { type: String, required: true, maxlength: 50000 },
  stdin: { type: String, default: "", maxlength: 20000 },
  stdout: { type: String, default: "" },
  stderr: { type: String, default: "" },
  compileOutput: { type: String, default: "" },
  status: { type: String, default: "Unknown" },
  statusId: { type: Number, default: null },
  executionTime: { type: String, default: null },
  memory: { type: Number, default: null },
}, { timestamps: true });

codeExecutionSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("CodeExecution", codeExecutionSchema);
