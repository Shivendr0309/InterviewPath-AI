import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { executeCode, isJudge0Configured } from "../utils/judge0.js";

const originalFetch = global.fetch;
const originalEnv = {
  url: process.env.JUDGE0_API_URL,
  key: process.env.JUDGE0_API_KEY,
  host: process.env.JUDGE0_API_HOST,
};

afterEach(() => {
  global.fetch = originalFetch;
  for (const [key, value] of Object.entries({
    JUDGE0_API_URL: originalEnv.url,
    JUDGE0_API_KEY: originalEnv.key,
    JUDGE0_API_HOST: originalEnv.host,
  })) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("Judge0 configuration is detected from the API URL", () => {
  delete process.env.JUDGE0_API_URL;
  assert.equal(isJudge0Configured(), false);
  process.env.JUDGE0_API_URL = "https://judge0.example";
  assert.equal(isJudge0Configured(), true);
});

test("executeCode sends C++ language id, custom stdin and RapidAPI headers", async () => {
  process.env.JUDGE0_API_URL = "https://judge0.example/";
  process.env.JUDGE0_API_KEY = "test-key";
  process.env.JUDGE0_API_HOST = "judge0.p.rapidapi.com";
  let request;
  global.fetch = async (url, options) => {
    request = { url, options };
    return {
      ok: true,
      json: async () => ({
        stdout: "42\n",
        status: { id: 3, description: "Accepted" },
        time: "0.01",
        memory: 1024,
      }),
    };
  };

  const result = await executeCode({ code: "int main() {}", language: "C++", stdin: "6 7" });
  assert.equal(request.url, "https://judge0.example/submissions?base64_encoded=false&wait=true");
  assert.equal(request.options.headers["X-RapidAPI-Key"], "test-key");
  assert.equal(request.options.headers["X-RapidAPI-Host"], "judge0.p.rapidapi.com");
  assert.deepEqual(JSON.parse(request.options.body), {
    source_code: "int main() {}",
    language_id: 54,
    stdin: "6 7",
  });
  assert.equal(result.statusId, 3);
  assert.equal(result.stdout, "42\n");
  assert.equal(result.memory, 1024);
});

test("executeCode rejects unsupported languages before making a request", async () => {
  process.env.JUDGE0_API_URL = "https://judge0.example";
  global.fetch = async () => { throw new Error("fetch should not be called"); };
  await assert.rejects(
    executeCode({ code: "print(1)", language: "Fortran" }),
    /Unsupported language/
  );
});

test("executeCode reports upstream HTTP errors clearly", async () => {
  process.env.JUDGE0_API_URL = "https://judge0.example";
  global.fetch = async () => ({
    ok: false,
    status: 403,
    text: async () => "API subscription required",
  });
  await assert.rejects(
    executeCode({ code: "int main() {}", language: "C++" }),
    /Judge0 request failed \(403\)/
  );
});
