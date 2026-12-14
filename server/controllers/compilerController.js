import CodeExecution from "../models/CodeExecution.js";
import { executeCode, isJudge0Configured } from "../utils/judge0.js";

const MAX_CODE_LENGTH = 50000;
const MAX_INPUT_LENGTH = 20000;
const SUPPORTED_LANGUAGES = [
  "C", "C++", "C#", "Java", "JavaScript", "Python", "Go", "Rust",
  "PHP", "Ruby", "Kotlin", "TypeScript", "Swift", "Bash", "SQL",
];

export const runCompilerCode = async (req, res) => {
  try {
    if (!isJudge0Configured()) {
      return res.status(503).json({ success: false, message: "Code execution is not configured. Set JUDGE0_API_URL and the required Judge0 credentials in the backend." });
    }

    const { code, language, stdin = "" } = req.body || {};
    if (typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ success: false, message: "Write some code before running it." });
    }
    if (code.length > MAX_CODE_LENGTH) {
      return res.status(400).json({ success: false, message: "Source code exceeds the 50 KB limit." });
    }
    if (!SUPPORTED_LANGUAGES.includes(language)) {
      return res.status(400).json({ success: false, message: "Choose a supported programming language." });
    }
    if (typeof stdin !== "string" || stdin.length > MAX_INPUT_LENGTH) {
      return res.status(400).json({ success: false, message: "Standard input must be text no longer than 20 KB." });
    }

    const result = await executeCode({ code, language, stdin });
    const record = await CodeExecution.create({
      userId: req.user.id,
      language,
      code,
      stdin,
      stdout: result.stdout,
      stderr: result.stderr,
      compileOutput: result.compileOutput,
      status: result.status,
      statusId: result.statusId,
      executionTime: result.time,
      memory: result.memory,
    });

    return res.json({
      success: true,
      data: {
        executionId: record._id,
        language,
        output: result.stdout,
        stdout: result.stdout,
        stderr: result.stderr,
        compileOutput: result.compileOutput,
        status: result.status,
        statusId: result.statusId,
        executionTime: result.time,
        memory: result.memory,
        completedAt: record.createdAt,
      },
    });
  } catch (error) {
    console.error("runCompilerCode error:", error);
    return res.status(502).json({ success: false, message: error.message || "Code execution failed." });
  }
};

export const getCompilerHistory = async (req, res) => {
  try {
    const items = await CodeExecution.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(25)
      .select("language code stdin stdout stderr compileOutput status statusId executionTime memory createdAt");
    return res.json({ success: true, data: items });
  } catch (error) {
    console.error("getCompilerHistory error:", error);
    return res.status(500).json({ success: false, message: "Unable to load execution history." });
  }
};
