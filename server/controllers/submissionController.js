import Problem from "../models/Problem.js";
import Submission from "../models/Submission.js";
import { executeCode, isJudge0Configured } from "../utils/judge0.js";

const MAX_CODE_LENGTH = 50000;
const MAX_INPUT_LENGTH = 20000;

const validatePayload = ({ code, language }) => {
  if (typeof code !== "string" || !code.trim()) return "Source code is required.";
  if (code.length > MAX_CODE_LENGTH) return "Source code exceeds the 50 KB limit.";
  if (!["C++", "Java", "Python", "JavaScript"].includes(language)) return "Choose a supported programming language.";
  return null;
};

const executeTestCases = async ({ code, language, testCases }) => {
  let passedCount = 0;
  let lastOutput = "";
  const cases = [];

  for (let index = 0; index < testCases.length; index += 1) {
    const test = testCases[index];
    const result = await executeCode({ code, language, stdin: test.input || "" });
    const compileError = Boolean(result.compileOutput);
    const runtimeError = Boolean(result.stderr);
    const actual = (result.stdout || "").trim();
    const expected = (test.expectedOutput || "").trim();
    const passed = !compileError && !runtimeError && result.statusId === 3 && actual === expected;

    if (passed) passedCount += 1;
    lastOutput = result.compileOutput || result.stderr || result.stdout || "";
    cases.push({
      case: index + 1,
      passed,
      status: result.status,
      executionTime: result.time,
      memory: result.memory,
      message: compileError ? "Compilation error" : runtimeError ? "Runtime error" : result.statusId !== 3 ? result.status : passed ? "Accepted" : "Wrong answer",
    });

    if (compileError || (result.statusId !== 3 && result.statusId !== 4)) break;
  }

  return {
    passed: passedCount === testCases.length && testCases.length > 0,
    verdict: passedCount === testCases.length && testCases.length > 0 ? "Accepted" : cases.at(-1)?.message || "Wrong answer",
    output: lastOutput,
    testResults: { passed: passedCount, total: testCases.length, cases },
    executionTime: cases.length ? cases.reduce((sum, item) => sum + (Number(item.executionTime) || 0), 0) : null,
    memory: cases.length ? Math.max(...cases.map(item => Number(item.memory) || 0)) : null,
  };
};

export const runCode = async (req, res) => {
  try {
    if (!isJudge0Configured()) {
      return res.status(503).json({ success: false, message: "Code execution is not configured. Configure Judge0 credentials on the backend." });
    }

    const { code, language, customInput } = req.body;
    const validationError = validatePayload({ code, language });
    if (validationError) return res.status(400).json({ success: false, message: validationError });
    if (customInput !== undefined && (typeof customInput !== "string" || customInput.length > MAX_INPUT_LENGTH)) {
      return res.status(400).json({ success: false, message: "Custom input must be text no longer than 20 KB." });
    }

    const problem = await Problem.findById(req.params.id).select("+testCases");
    if (!problem) return res.status(404).json({ success: false, message: "Problem not found" });

    if (customInput !== undefined) {
      const execution = await executeCode({ code, language, stdin: customInput });
      const compileError = Boolean(execution.compileOutput);
      const runtimeError = Boolean(execution.stderr);
      const passed = !compileError && !runtimeError && execution.statusId === 3;
      return res.json({
        success: true,
        data: {
          mode: "custom",
          passed,
          verdict: compileError ? "Compilation Error" : runtimeError ? "Runtime Error" : execution.status,
          output: execution.stdout,
          stderr: execution.stderr,
          compileOutput: execution.compileOutput,
          executionTime: execution.time,
          memory: execution.memory,
          status: execution.status,
        },
      });
    }

    const sampleTests = (problem.testCases || []).filter(test => test.isSample);
    const testsToRun = sampleTests.length ? sampleTests : (problem.testCases || []).slice(0, 1);
    if (!testsToRun.length) return res.status(400).json({ success: false, message: "No sample test cases are configured for this problem." });

    const result = await executeTestCases({ code, language, testCases: testsToRun });
    return res.json({ success: true, data: { mode: "sample", ...result } });
  } catch (error) {
    console.error("runCode error:", error);
    return res.status(502).json({ success: false, message: error.message || "Code execution failed" });
  }
};

export const submitCode = async (req, res) => {
  try {
    if (!isJudge0Configured()) {
      return res.status(503).json({ success: false, message: "Code execution is not configured. Configure Judge0 credentials on the backend." });
    }

    const { code, language } = req.body;
    const validationError = validatePayload({ code, language });
    if (validationError) return res.status(400).json({ success: false, message: validationError });

    const problem = await Problem.findById(req.params.id).select("+testCases");
    if (!problem) return res.status(404).json({ success: false, message: "Problem not found" });
    if (!problem.testCases?.length) return res.status(400).json({ success: false, message: "This problem has no test cases configured" });

    const result = await executeTestCases({ code, language, testCases: problem.testCases });
    const submission = await Submission.create({
      userId: req.user.id,
      problemId: problem._id,
      language,
      code,
      mode: "submit",
      passed: result.passed,
      output: result.output,
      testResults: { passed: result.testResults.passed, total: result.testResults.total },
    });

    return res.json({ success: true, data: { ...result, submissionId: submission._id } });
  } catch (error) {
    console.error("submitCode error:", error);
    return res.status(502).json({ success: false, message: error.message || "Failed to submit code" });
  }
};

export const getSubmissionHistory = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const { status, language } = req.query;
    const query = { userId: req.user.id };

    if (status === "Accepted") query.passed = true;
    if (status === "Rejected") query.passed = false;
    if (language && language !== "All") query.language = language;

    const [items, total, allSubmissions] = await Promise.all([
      Submission.find(query)
        .populate("problemId", "title difficulty topic")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select("problemId language code passed output testResults createdAt"),
      Submission.countDocuments(query),
      Submission.find({ userId: req.user.id })
        .populate("problemId", "topic")
        .select("problemId language passed createdAt"),
    ]);

    const accepted = allSubmissions.filter(item => item.passed).length;
    const languageCounts = {};
    const topicCounts = {};
    const recentActivity = {};

    allSubmissions.forEach(item => {
      languageCounts[item.language] = (languageCounts[item.language] || 0) + 1;
      const topic = item.problemId?.topic || "Uncategorized";
      if (!topicCounts[topic]) topicCounts[topic] = { attempts: 0, accepted: 0 };
      topicCounts[topic].attempts += 1;
      if (item.passed) topicCounts[topic].accepted += 1;
      const day = new Date(item.createdAt).toISOString().slice(0, 10);
      recentActivity[day] = (recentActivity[day] || 0) + 1;
    });

    return res.json({
      success: true,
      data: {
        items,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        summary: {
          totalSubmissions: allSubmissions.length,
          accepted,
          rejected: allSubmissions.length - accepted,
          acceptanceRate: allSubmissions.length ? Math.round((accepted / allSubmissions.length) * 100) : 0,
          languages: languageCounts,
          topics: topicCounts,
          recentActivity,
        },
      },
    });
  } catch (error) {
    console.error("getSubmissionHistory error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch submission history" });
  }
};
