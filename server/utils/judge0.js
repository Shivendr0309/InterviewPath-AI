const LANGUAGE_IDS = {
  JavaScript: 63,
  Python: 71,
  "C++": 54,
  Java: 62,
};

const getConfig = () => ({
  url: process.env.JUDGE0_API_URL,
  key: process.env.JUDGE0_API_KEY,
  host: process.env.JUDGE0_API_HOST,
});

export const isJudge0Configured = () => Boolean(getConfig().url);

export const executeCode = async ({ code, language, stdin = "" }) => {
  const { url, key, host } = getConfig();

  if (!url) {
    throw new Error("Code execution is not configured. Set JUDGE0_API_URL and the required Judge0 credentials in server/.env.");
  }

  const languageId = LANGUAGE_IDS[language];
  if (!languageId) throw new Error(`Unsupported language: ${language}`);
  if (typeof code !== "string" || !code.trim()) throw new Error("Source code cannot be empty.");
  if (code.length > 50000) throw new Error("Source code exceeds the 50 KB limit.");
  if (typeof stdin !== "string" || stdin.length > 20000) throw new Error("Custom input exceeds the 20 KB limit.");

  const headers = { "Content-Type": "application/json" };
  if (key) headers["X-RapidAPI-Key"] = key;
  if (host) headers["X-RapidAPI-Host"] = host;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const submitRes = await fetch(`${url.replace(/\/$/, "")}/submissions?base64_encoded=false&wait=true`, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({ source_code: code, language_id: languageId, stdin }),
    });

    if (!submitRes.ok) {
      const responseText = await submitRes.text();
      throw new Error(`Judge0 request failed (${submitRes.status}): ${responseText.slice(0, 500)}`);
    }

    const result = await submitRes.json();
    return {
      stdout: result.stdout || "",
      stderr: result.stderr || "",
      compileOutput: result.compile_output || "",
      status: result.status?.description || "Unknown",
      statusId: result.status?.id ?? null,
      time: result.time ?? null,
      memory: result.memory ?? null,
    };
  } catch (error) {
    if (error.name === "AbortError") throw new Error("Code execution timed out while waiting for Judge0.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};
