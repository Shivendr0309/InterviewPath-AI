import { useEffect, useMemo, useState } from "react";
import {
  FaCode, FaPlay, FaTrash, FaExpand, FaCompress,
  FaTerminal, FaHistory, FaClock, FaMemory, FaCheckCircle,
  FaExclamationTriangle, FaCopy, FaDownload, FaRedo,
} from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import CodeEditor from "../components/CodeEditor";
import { executeCompilerCode, getCompilerHistory } from "../services/compilerService";

const LANGUAGES = [
  { name: "C++", extension: "cpp", version: "C++17" },
  { name: "C", extension: "c", version: "C17" },
  { name: "Java", extension: "java", version: "OpenJDK" },
  { name: "Python", extension: "py", version: "Python 3" },
  { name: "JavaScript", extension: "js", version: "Node.js" },
  { name: "TypeScript", extension: "ts", version: "TypeScript" },
  { name: "C#", extension: "cs", version: ".NET" },
  { name: "Go", extension: "go", version: "Go" },
  { name: "Rust", extension: "rs", version: "Rust" },
  { name: "PHP", extension: "php", version: "PHP" },
  { name: "Ruby", extension: "rb", version: "Ruby" },
  { name: "Kotlin", extension: "kt", version: "Kotlin" },
  { name: "Swift", extension: "swift", version: "Swift" },
  { name: "Bash", extension: "sh", version: "Bash" },
  { name: "SQL", extension: "sql", version: "SQL" },
];

const STARTERS = {
  "C++": '#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, CodeLab!" << endl;\n    return 0;\n}\n',
  C: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, CodeLab!\\n");\n    return 0;\n}\n',
  Java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, CodeLab!");\n    }\n}\n',
  Python: 'print("Hello, CodeLab!")\n',
  JavaScript: 'console.log("Hello, CodeLab!");\n',
  TypeScript: 'const message: string = "Hello, CodeLab!";\nconsole.log(message);\n',
  "C#": 'using System;\n\nclass Program {\n    static void Main() {\n        Console.WriteLine("Hello, CodeLab!");\n    }\n}\n',
  Go: 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, CodeLab!")\n}\n',
  Rust: 'fn main() {\n    println!("Hello, CodeLab!");\n}\n',
  PHP: '<?php\necho "Hello, CodeLab!\\n";\n',
  Ruby: 'puts "Hello, CodeLab!"\n',
  Kotlin: 'fun main() {\n    println("Hello, CodeLab!")\n}\n',
  Swift: 'print("Hello, CodeLab!")\n',
  Bash: 'echo "Hello, CodeLab!"\n',
  SQL: 'SELECT "Hello, CodeLab!" AS message;\n',
};

function CodeLab() {
  const [language, setLanguage] = useState("C++");
  const [drafts, setDrafts] = useState({ "C++": STARTERS["C++"] });
  const [stdin, setStdin] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [running, setRunning] = useState(false);
  const [activePanel, setActivePanel] = useState("output");
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);

  const currentCode = drafts[language] ?? STARTERS[language];
  const selectedLanguage = useMemo(() => LANGUAGES.find(item => item.name === language), [language]);

  useEffect(() => {
    let active = true;
    getCompilerHistory()
      .then(items => { if (active) setHistory(Array.isArray(items) ? items : []); })
      .catch(() => { if (active) setHistory([]); })
      .finally(() => { if (active) setHistoryLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const onKeyDown = event => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        runCode();
      }
      if (event.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const updateCode = value => setDrafts(current => ({ ...current, [language]: value }));

  async function runCode() {
    if (running) return;
    setRunning(true);
    setError("");
    setResult(null);
    setActivePanel("output");
    try {
      const data = await executeCompilerCode({ code: currentCode, language, stdin });
      setResult(data);
      setHistory(current => [data, ...current.filter(item => item.executionId !== data.executionId)].slice(0, 25));
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Execution failed. Please try again.");
    } finally {
      setRunning(false);
    }
  }

  const clearConsole = () => { setResult(null); setError(""); };
  const loadHistoryItem = item => {
    setLanguage(item.language);
    setDrafts(current => ({ ...current, [item.language]: item.code }));
    setStdin(item.stdin || "");
    setResult({
      ...item,
      output: item.stdout || "",
      executionTime: item.executionTime,
    });
    setError("");
    setActivePanel("output");
  };

  const copyOutput = async () => {
    const text = result?.stdout || result?.stderr || result?.compileOutput || "";
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  const downloadCode = () => {
    const blob = new Blob([currentCode], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `main.${selectedLanguage.extension}`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const editor = (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#4B2635] bg-[#1B1015] shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#26141D] px-4 py-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <FaCode className="text-[#EF88AD]" />
          <span>main.{selectedLanguage.extension}</span>
          <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/55">{selectedLanguage.version}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={downloadCode} title="Download source" className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 text-white/70 hover:bg-white/10"><FaDownload size={12} /></button>
          <button onClick={() => setFullscreen(value => !value)} title={fullscreen ? "Exit fullscreen" : "Fullscreen editor"} className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 text-white/70 hover:bg-white/10">{fullscreen ? <FaCompress size={12} /> : <FaExpand size={12} />}</button>
        </div>
      </div>
      <div className="min-h-[360px] flex-1 p-2 sm:p-3">
        <CodeEditor code={currentCode} onChange={updateCode} language={language} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#26141D] px-4 py-3">
        <span className="text-[11px] text-white/45">Ctrl + Enter to run · Drafts are kept per language</span>
        <div className="flex gap-2">
          <button onClick={() => updateCode(STARTERS[language])} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/70 hover:bg-white/10"><FaRedo /> Reset</button>
          <button onClick={runCode} disabled={running || !currentCode.trim()} className="inline-flex items-center gap-2 rounded-lg bg-[#A53860] px-5 py-2 text-xs font-bold text-white shadow-lg shadow-black/20 transition hover:bg-[#8C2C50] disabled:cursor-not-allowed disabled:opacity-50"><FaPlay /> {running ? "Running…" : "Run Code"}</button>
        </div>
      </div>
    </div>
  );

  return (
    <DashboardLayout title="CodeLab" subtitle="A simple online compiler to write, run and debug programs in multiple languages.">
      <div className="space-y-4">
        <section className="overflow-hidden rounded-2xl bg-[#3A0519] p-5 text-white sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-pink-100"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Online execution environment</div>
              <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">InterviewPath <span className="text-[#EF88AD]">CodeLab</span></h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/65">Write any program, provide standard input and run it instantly. No problem statements, hidden tests or submissions.</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-semibold text-white/75">
              <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-2">15 languages</span>
              <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-2">Monaco Editor</span>
              <span className="rounded-lg border border-white/15 bg-white/5 px-3 py-2">Judge0 runtime</span>
            </div>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.75fr)]">
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F1D5E0] bg-white p-3">
              <label className="flex min-w-0 flex-1 items-center gap-3">
                <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-slate-500">Language</span>
                <select value={language} onChange={event => { setLanguage(event.target.value); clearConsole(); }} className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-[#3A0519] outline-none focus:border-[#A53860] sm:max-w-xs">
                  {LANGUAGES.map(item => <option key={item.name} value={item.name}>{item.name} · {item.version}</option>)}
                </select>
              </label>
              <span className="text-[11px] text-slate-400">Source file: main.{selectedLanguage.extension}</span>
            </div>
            <div className={fullscreen ? "fixed inset-0 z-[100] flex flex-col bg-[#120A0E] p-3 sm:p-5" : "flex min-h-[520px] flex-col"}>
              {fullscreen && <div className="mb-3 flex items-center justify-between text-sm font-semibold text-white"><span>CodeLab · {language}</span><button onClick={() => setFullscreen(false)} className="rounded-lg border border-white/20 px-3 py-2 text-xs hover:bg-white/10">Exit fullscreen</button></div>}
              {editor}
            </div>
          </div>

          <aside className="flex min-w-0 flex-col gap-3">
            <section className="overflow-hidden rounded-2xl border border-[#F1D5E0] bg-white">
              <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3 text-sm font-bold text-[#3A0519]"><FaTerminal className="text-[#A53860]" /> Standard Input (stdin)</div>
              <div className="p-3">
                <textarea value={stdin} onChange={event => setStdin(event.target.value)} rows={7} placeholder={"Enter program input here...\nExample:\n5 10"} className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-5 text-slate-700 outline-none transition focus:border-[#A53860] focus:bg-white focus:ring-2 focus:ring-[#A53860]/10" />
                <p className="mt-2 text-[10px] leading-4 text-slate-400">This text is passed to your program through standard input. Maximum 20 KB.</p>
              </div>
            </section>

            <section className="min-h-[300px] overflow-hidden rounded-2xl border border-[#F1D5E0] bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#3A0519]"><FaTerminal className="text-[#A53860]" /> Run console</div>
                <button onClick={clearConsole} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 hover:text-[#A53860]"><FaTrash /> Clear</button>
              </div>
              <div className="flex border-b border-slate-100 px-3">
                <button onClick={() => setActivePanel("output")} className={`border-b-2 px-3 py-2.5 text-xs font-bold ${activePanel === "output" ? "border-[#A53860] text-[#670D2F]" : "border-transparent text-slate-400"}`}>Output</button>
                <button onClick={() => setActivePanel("history")} className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-bold ${activePanel === "history" ? "border-[#A53860] text-[#670D2F]" : "border-transparent text-slate-400"}`}><FaHistory /> History</button>
              </div>
              <div className="p-4">
                {activePanel === "output" && <>
                  {running && <div className="flex items-center gap-2 text-sm text-slate-500"><span className="h-2 w-2 animate-pulse rounded-full bg-[#A53860]" /> Compiling and executing your program…</div>}
                  {!running && error && <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-xs leading-5 text-rose-700"><FaExclamationTriangle className="mt-0.5 shrink-0" />{error}</div>}
                  {!running && !error && result && <>
                    <div className={`mb-3 flex items-center justify-between gap-2 rounded-xl p-3 text-xs font-bold ${result.statusId === 3 ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
                      <span className="flex items-center gap-2">{result.statusId === 3 ? <FaCheckCircle /> : <FaExclamationTriangle />}{result.status || "Execution finished"}</span>
                      <button onClick={copyOutput} className="inline-flex items-center gap-1.5 rounded-md bg-white/70 px-2 py-1 text-[10px]">{copied ? "Copied" : <><FaCopy /> Copy</>}</button>
                    </div>
                    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Program output</p>
                    <pre className="max-h-44 min-h-16 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-[#1B1015] p-3 font-mono text-xs leading-5 text-pink-100">{result.stdout || result.output || (result.statusId === 3 ? "Program finished successfully with no output." : "No standard output.")}</pre>
                    {(result.compileOutput || result.stderr) && <><p className="mb-1 mt-3 text-[10px] font-bold uppercase tracking-wider text-rose-500">{result.compileOutput ? "Compilation output" : "Runtime error"}</p><pre className="max-h-36 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-rose-50 p-3 font-mono text-xs leading-5 text-rose-700">{result.compileOutput || result.stderr}</pre></>}
                    <div className="mt-3 flex flex-wrap gap-3 text-[10px] text-slate-500">
                      {result.executionTime != null && <span className="inline-flex items-center gap-1"><FaClock /> {result.executionTime}s</span>}
                      {result.memory != null && <span className="inline-flex items-center gap-1"><FaMemory /> {result.memory} KB</span>}
                    </div>
                  </>}
                  {!running && !error && !result && <div className="py-8 text-center"><div className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-[#FFF0F5] text-[#A53860]"><FaTerminal /></div><p className="mt-3 text-xs font-semibold text-slate-600">Your output will appear here</p><p className="mt-1 text-[11px] text-slate-400">Click Run Code or press Ctrl + Enter.</p></div>}
                </>}
                {activePanel === "history" && <div className="max-h-[390px] space-y-2 overflow-y-auto">
                  {historyLoading && <p className="py-6 text-center text-xs text-slate-400">Loading execution history…</p>}
                  {!historyLoading && history.length === 0 && <p className="py-8 text-center text-xs text-slate-400">Your recent runs will appear here.</p>}
                  {history.map((item, index) => <button key={item.executionId || item._id || index} onClick={() => loadHistoryItem(item)} className="w-full rounded-xl border border-slate-100 p-3 text-left transition hover:border-[#E7B6C9] hover:bg-[#FFF9FB]">
                    <div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-[#3A0519]">{item.language}</span><span className={`text-[10px] font-semibold ${item.statusId === 3 ? "text-emerald-700" : "text-amber-700"}`}>{item.status}</span></div>
                    <p className="mt-1 line-clamp-2 font-mono text-[10px] text-slate-500">{item.code}</p>
                    <p className="mt-2 text-[10px] text-slate-400">{new Date(item.createdAt || item.completedAt).toLocaleString()}</p>
                  </button>)}
                </div>}
              </div>
            </section>
            <div className="rounded-xl border border-[#F1D5E0] bg-[#FFF9FB] p-3 text-[11px] leading-5 text-slate-500">Execution runs on the configured Judge0 service. Do not enter passwords, API keys or other secrets into code or standard input. Available languages depend on the runtimes installed by the server administrator.</div>
          </aside>
        </section>
      </div>
    </DashboardLayout>
  );
}

export default CodeLab;
