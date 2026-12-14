const PISTON_LANGUAGE_ALIASES = {
  C: ["c"],
  "C++": ["c++", "cpp"],
  "C#": ["csharp", "c#"],
  Java: ["java"],
  JavaScript: ["javascript", "js", "node"],
  Python: ["python", "py"],
  Go: ["go"],
  Rust: ["rust"],
  PHP: ["php"],
  Ruby: ["ruby"],
  Kotlin: ["kotlin"],
  TypeScript: ["typescript", "ts"],
  Swift: ["swift"],
  Bash: ["bash", "sh"],
};

const FILE_NAMES = {
  C: "main.c",
  "C++": "main.cpp",
  "C#": "Main.cs",
  Java: "Main.java",
  JavaScript: "main.js",
  Python: "main.py",
  Go: "main.go",
  Rust: "main.rs",
  PHP: "main.php",
  Ruby: "main.rb",
  Kotlin: "Main.kt",
  TypeScript: "main.ts",
  Swift: "main.swift",
  Bash: "main.sh",
};

const RUNTIMES_CACHE_MS = 5 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 25_000;
const MAX_OUTPUT_LENGTH = 100_000;
let cachedRuntimes = null;
let runtimesFetchedAt = 0;

const getConfig = () => ({
  url: process.env.PISTON_API_URL?.replace(/\\/$/, ""),
  token: process.env.PISTON_API_TOKEN,
});

export const isPistonConfigured = () => Boolean(getConfig().url);
export const getSupportedLanguages = () => Object.keys(PISTON_LANGUAGE_ALIASES);

const pistonRequest = async (path, options = {}) => {
  const { url, token } = getConfig();
  if (!url) throw new Error("Code execution is not configured. Set PISTON_API_URL to your self-hosted Piston API.");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const headers = { Accept: "application/json", ...options.headers };
    if (options.body) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`${url}${path}`, { ...options, headers, signal: controller.signal });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload.message || `Piston request failed with status ${response.status}.`);
    }
    return payload;
  } catch (error) {
    if (error.name === "AbortError") throw new Error("Piston did not respond within 25 seconds. Please try again.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

const getRuntimes = async () => {
  if (cachedRuntimes && Date.now() - runtimesFetchedAt < RUNTIMES_CACHE_MS) return cachedRuntimes;
  const runtimes = await pistonRequest("/runtimes");
  if (!Array.isArray(runtimes)) throw new Error("Piston returned an invalid runtime list.");
  cachedRuntimes = runtimes;
  runtimesFetchedAt = Date.now();
  return runtimes;
};

const resolveRuntime = (runtimes, language) => {
  const aliases = PISTON_LANGUAGE_ALIASES[language];
  if (!aliases) throw new Error(`Unsupported language: ${language}`);
  const matches = runtimes.filter(runtime => {
    const names = [runtime.language, ...(runtime.aliases || [])].map(value => String(value).toLowerCase());
    return aliases.some(alias => names.includes(alias));
  });
  if (!matches.length) {
    throw new Error(`${language} is not installed on the configured Piston server yet. Install its runtime on the Piston host or choose another language.`);
  }
  return matches[0];
};

export const executeCode = async ({ code, language, stdin = "" }) => {
  if (typeof code !== "string" || !code.trim()) throw new Error("Source code cannot be empty.");
  if (code.length > 50000) throw new Error("Source code exceeds the 50 KB limit.");
  if (typeof stdin !== "string" || stdin.length > 20000) throw new Error("Custom input exceeds the 20 KB limit.");

  const runtimes = await getRuntimes();
  const runtime = resolveRuntime(runtimes, language);
  const result = await pistonRequest("/execute", {
    method: "POST",
    body: JSON.stringify({
      language: runtime.language,
      version: runtime.version,
      files: [{ name: FILE_NAMES[language], content: code }],
      stdin,
      args: [],
      compile_timeout: 10_000,
      run_timeout: 5_000,
      compile_memory_limit: 256_000_000,
      run_memory_limit: 128_000_000,
    }),
  });

  const compile = result.compile || {};
  const run = result.run || {};
  const compileOutput = String(compile.output || compile.stderr || compile.stdout || "").slice(0, MAX_OUTPUT_LENGTH);
  const stdout = String(run.stdout || "").slice(0, MAX_OUTPUT_LENGTH);
  const stderr = String(run.stderr || "").slice(0, MAX_OUTPUT_LENGTH);
  const compileFailed = result.compile && (compile.code !== 0 || compile.signal);
  const timedOut = [compile.signal, run.signal].some(signal => String(signal || "").toUpperCase().includes("TIME"));
  const success = !compileFailed && run.code === 0 && !run.signal;

  return {
    stdout,
    stderr,
    compileOutput,
    status: timedOut ? "Time Limit Exceeded" : compileFailed ? "Compilation Error" : success ? "Accepted" : "Runtime Error",
    statusId: success ? 3 : timedOut ? 5 : compileFailed ? 6 : 11,
    time: null,
    memory: null,
  };
};
