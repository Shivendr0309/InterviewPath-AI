import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FaArrowLeft, FaCheckCircle, FaChevronDown, FaChevronRight,
  FaClock, FaCode, FaExpand, FaLightbulb, FaPlay, FaPaperPlane,
  FaTerminal, FaTimesCircle
} from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import CodeEditor from "../components/CodeEditor";
import { getProblemById, runCode, submitCode } from "../services/problemService";

const LANGUAGES = ["C++", "Java", "Python", "JavaScript"];
const STARTER = {
  "C++": "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n",
  Java: "public class Main {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}\n",
  Python: "def solve():\n    # Write your solution here\n    pass\n\nif __name__ == \"__main__\":\n    solve()\n",
  JavaScript: "function solve() {\n  // Write your solution here\n}\n\nsolve();\n",
};

function ProblemDetail() {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState("C++");
  const [code, setCode] = useState(STARTER["C++"]);
  const [codeByLanguage, setCodeByLanguage] = useState({ "C++": STARTER["C++"] });
  const [customInput, setCustomInput] = useState("");
  const [activeTab, setActiveTab] = useState("description");
  const [showHints, setShowHints] = useState(false);
  const [result, setResult] = useState(null);
  const [runError, setRunError] = useState("");
  const [busy, setBusy] = useState("");
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getProblemById(id);
        if (active) {
          setProblem(data);
          setCustomInput(data.sampleTests?.[0]?.input || "");
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || "Unable to load this problem.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    const onKeyDown = event => {
      if (event.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const changeLanguage = value => {
    setLanguage(value);
    setCode(codeByLanguage[value] || STARTER[value]);
    setResult(null);
    setRunError("");
  };

  const handleCodeChange = value => {
    setCode(value);
    setCodeByLanguage(current => ({ ...current, [language]: value }));
  };

  const execute = async mode => {
    setBusy(mode);
    setResult(null);
    setRunError("");
    try {
      const response = mode === "run"
        ? await runCode(id, { code, language, customInput })
        : await submitCode(id, { code, language });
      setResult(response.data);
    } catch (err) {
      setRunError(err.response?.data?.message || (mode === "run" ? "Code execution failed. Check your runner configuration and try again." : "Submission failed. Please try again."));
    } finally {
      setBusy("");
    }
  };

  if (loading) return <DashboardLayout title="Coding Workspace"><div className="grid gap-4 lg:grid-cols-2"><div className="h-[520px] animate-pulse rounded-2xl bg-white" /><div className="h-[520px] animate-pulse rounded-2xl bg-white" /></div></DashboardLayout>;
  if (error || !problem) return <DashboardLayout title="Coding Workspace"><div className="rounded-2xl border border-rose-200 bg-white p-10 text-center"><p className="font-semibold text-rose-700">{error || "Problem not found."}</p><Link to="/coding-practice" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#670D2F]"><FaArrowLeft /> Back to problems</Link></div></DashboardLayout>;

  const difficulty = problem.difficulty || "—";
  const resultPassed = Boolean(result?.passed);
  const fileExtension = { "C++": "cpp", Java: "java", Python: "py", JavaScript: "js" }[language];

  const editor = <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#4B2635] bg-[#1B1015] shadow-xl">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#26141D] px-4 py-3">
      <div className="flex items-center gap-2 text-sm font-semibold text-white"><FaCode className="text-[#EF88AD]" /> Solution.{fileExtension} <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/50">{language}</span></div>
      <div className="flex items-center gap-2">
        <select value={language} onChange={e => changeLanguage(e.target.value)} className="rounded-lg border border-white/15 bg-[#3A2430] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-[#EF88AD]">{LANGUAGES.map(lang => <option key={lang}>{lang}</option>)}</select>
        <button onClick={() => setFullscreen(v => !v)} title={fullscreen ? "Exit full screen" : "Expand editor"} className="grid h-8 w-8 place-items-center rounded-lg border border-white/15 text-white/70 hover:bg-white/10"><FaExpand size={12} /></button>
      </div>
    </div>
    <div className="min-h-[340px] flex-1 p-2 sm:p-3"><CodeEditor code={code} onChange={handleCodeChange} language={language} /></div>
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#26141D] px-4 py-3">
      <span className="text-[11px] text-white/40">Standard input / output · Your code is kept when switching languages</span>
      <div className="flex gap-2">
        <button onClick={() => execute("run")} disabled={Boolean(busy)} className="inline-flex items-center gap-2 rounded-lg border border-[#EF88AD]/50 px-4 py-2 text-xs font-bold text-[#EF88AD] transition hover:bg-[#EF88AD]/10 disabled:opacity-50"><FaPlay /> {busy === "run" ? "Running…" : "Run code"}</button>
        <button onClick={() => execute("submit")} disabled={Boolean(busy)} className="inline-flex items-center gap-2 rounded-lg bg-[#A53860] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#8C2C50] disabled:opacity-50"><FaPaperPlane /> {busy === "submit" ? "Submitting…" : "Submit"}</button>
      </div>
    </div>
  </div>;

  return <DashboardLayout title="Coding Workspace" subtitle="Understand the challenge, implement your approach and validate your solution.">
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/coding-practice" className="inline-flex items-center gap-2 text-sm font-semibold text-[#670D2F] hover:text-[#A53860]"><FaArrowLeft /> Problem library</Link>
        <Link to="/coding-practice/history" className="text-xs font-semibold text-slate-500 hover:text-[#A53860]">View submission history <FaChevronRight className="ml-1 inline" /></Link>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(300px,0.82fr)_minmax(0,1.18fr)]">
        <section className="min-w-0 overflow-hidden rounded-2xl border border-[#F1D5E0] bg-white">
          <div className="border-b border-[#F1D5E0] bg-[#FFF9FB] p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${difficulty === "Easy" ? "bg-emerald-50 text-emerald-700" : difficulty === "Medium" ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"}`}>{difficulty}</span><span className="rounded-full bg-[#FCEAF0] px-2.5 py-1 text-[11px] font-semibold text-[#670D2F]">{problem.topic || "General"}</span></div>
            <h1 className="mt-3 text-xl font-bold leading-snug tracking-tight text-[#3A0519] sm:text-2xl">{problem.title}</h1>
            <div className="mt-3 flex flex-wrap gap-1.5">{(problem.companyTags || []).map((tag, i) => <span key={i} className="rounded-md border border-slate-200 px-2 py-1 text-[10px] font-medium text-slate-500">{tag}</span>)}</div>
          </div>
          <div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-3 pt-2">
            {[["description", "Description"], ["examples", "Examples"], ["constraints", "Constraints"]].map(([key, label]) => <button key={key} onClick={() => setActiveTab(key)} className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-bold transition ${activeTab === key ? "border-[#A53860] text-[#670D2F]" : "border-transparent text-slate-400 hover:text-slate-700"}`}>{label}</button>)}
          </div>
          <div className="max-h-[620px] min-h-[340px] overflow-y-auto p-5 sm:p-6">
            {activeTab === "description" && <div className="space-y-5"><div><h2 className="mb-2 text-sm font-bold text-[#3A0519]">Problem statement</h2><p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">{problem.description || "No description provided."}</p></div>{problem.hints?.length > 0 && <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4"><button onClick={() => setShowHints(v => !v)} className="flex w-full items-center justify-between text-sm font-bold text-amber-800"><span className="flex items-center gap-2"><FaLightbulb /> Need a hint?</span><FaChevronDown className={`transition ${showHints ? "rotate-180" : ""}`} /></button>{showHints && <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-amber-900">{problem.hints.map((hint, i) => <li key={i}>{hint}</li>)}</ol>}</div>}</div>}
            {activeTab === "examples" && <div className="space-y-4">{problem.examples?.length ? problem.examples.map((example, i) => <div key={i} className="overflow-hidden rounded-xl border border-slate-200"><div className="border-b border-slate-100 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-500">Example {i + 1}</div><div className="space-y-3 p-4 text-sm"><div><p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Input</p><pre className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-700">{example.input}</pre></div><div><p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Output</p><pre className="whitespace-pre-wrap rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-700">{example.output}</pre></div>{example.explanation && <p className="text-xs leading-5 text-slate-500">{example.explanation}</p>}</div></div>) : <p className="text-sm text-slate-500">No examples provided.</p>}</div>}
            {activeTab === "constraints" && <div><h2 className="mb-3 text-sm font-bold text-[#3A0519]">Input constraints</h2>{problem.constraints?.length ? <ul className="space-y-2">{problem.constraints.map((item, i) => <li key={i} className="flex gap-2 text-sm leading-6 text-slate-600"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#A53860]" />{item}</li>)}</ul> : <p className="text-sm text-slate-500">No constraints provided.</p>}</div>}
          </div>
        </section>

        <section className="flex min-w-0 flex-col gap-4">
          {editor}
          <section className="overflow-hidden rounded-2xl border border-[#F1D5E0] bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><div className="flex items-center gap-2 text-sm font-bold text-[#3A0519]"><FaTerminal className="text-[#A53860]" /> Execution console</div><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{busy ? "Processing" : result ? "Completed" : "Ready"}</span></div>
            <div className="border-b border-slate-100 p-4">
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">Custom input (stdin)</label>
              <textarea value={customInput} onChange={event => setCustomInput(event.target.value)} rows={3} placeholder="Enter input for your program..." className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-5 text-slate-700 outline-none transition focus:border-[#A53860] focus:bg-white focus:ring-2 focus:ring-[#A53860]/10" />
              <p className="mt-1 text-[10px] text-slate-400">Run code uses this input only. Submit evaluates the problem's full test suite.</p>
            </div>
            <div className="min-h-24 p-4">
              {busy && <div className="flex items-center gap-2 text-sm text-slate-500"><span className="h-2 w-2 animate-pulse rounded-full bg-[#A53860]" /> {busy === "run" ? "Running your code…" : "Evaluating submission…"}</div>}
              {!busy && runError && <div className="flex items-start gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700"><FaTimesCircle className="mt-0.5 shrink-0" />{runError}</div>}
              {!busy && result && <div className="space-y-3"><div className={`flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 ${resultPassed ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}><span className="flex items-center gap-2 text-sm font-bold">{resultPassed ? <FaCheckCircle /> : <FaTimesCircle />}{result.verdict || (resultPassed ? "All test cases passed" : "Some test cases failed")}</span>{result.testResults && <span className="text-xs font-semibold">{result.testResults.passed}/{result.testResults.total} tests passed</span>}</div>{result.testResults?.cases?.length > 0 && <div className="flex flex-wrap gap-2">{result.testResults.cases.map(item => <span key={item.case} className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${item.passed ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>Case {item.case}: {item.message}</span>)}</div>}{result.output && <div><p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Program output</p><pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-xl bg-[#1B1015] p-3 font-mono text-xs leading-5 text-pink-100">{result.output}</pre></div>}{result.executionTime != null && <p className="flex flex-wrap items-center gap-4 text-xs text-slate-500"><span className="flex items-center gap-2"><FaClock /> Execution time: {result.executionTime}s</span>{result.memory != null && <span>Memory: {result.memory} KB</span>}</p>}{(result.compileOutput || result.stderr) && <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-xl bg-rose-50 p-3 font-mono text-xs text-rose-700">{result.compileOutput || result.stderr}</pre>}</div>}
              {!busy && !runError && !result && <p className="text-sm text-slate-400">Run your code to see output and test results here. Submit when you're ready for evaluation.</p>}
            </div>
          </section>
        </section>
      </div>
    </div>
    {fullscreen && <div className="fixed inset-0 z-[100] flex flex-col bg-[#1B1015] p-3 sm:p-5"><div className="mb-3 flex items-center justify-between"><div className="text-sm font-bold text-white">{problem.title} <span className="ml-2 text-xs font-normal text-white/50">· {language}</span></div><button onClick={() => setFullscreen(false)} className="rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10">Exit full screen</button></div><div className="flex min-h-0 flex-1">{editor}</div></div>}
  </DashboardLayout>;
}

export default ProblemDetail;
