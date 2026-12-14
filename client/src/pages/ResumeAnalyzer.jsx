import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { FaUpload, FaFilePdf, FaBullseye, FaChartLine, FaLightbulb, FaPen, FaArrowLeft, FaCheckCircle, FaSyncAlt, FaFileAlt, FaStar, FaTimes, FaDownload } from "react-icons/fa";

const card = "bg-white border border-[#F1D5E0] rounded-3xl p-6 shadow-sm";
const iconBox = "w-10 h-10 rounded-xl bg-[#FCE5ED] text-[#A53860] flex items-center justify-center shrink-0";

function ResumeAnalyzer() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const selectFile = (selected) => {
    if (!selected) return;
    const isPdf = selected.type === "application/pdf" || selected.name.toLowerCase().endsWith(".pdf");
    const isDocx = selected.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || selected.name.toLowerCase().endsWith(".docx");
    if (!isPdf && !isDocx) { setMessage("Only PDF and DOCX files are allowed."); return; }
    if (selected.size > 5 * 1024 * 1024) { setMessage("Resume size must be less than 5 MB."); return; }
    setFile(selected); setAnalysis(null); setMessage("");
  };

  const analyze = async (event) => {
    event.preventDefault();
    if (!file) { setMessage("Please upload your resume."); return; }
    const token = localStorage.getItem("token");
    if (!token) { setMessage("Please login to analyze your resume."); return; }
    const data = new FormData();
    data.append("resume", file);
    if (jobDescription.trim()) data.append("jobDescription", jobDescription.trim());
    try {
      setLoading(true); setMessage(""); setAnalysis(null);
      const response = await api.post("/resume/analyze", data, { headers: { Authorization: "Bearer " + token } });
      setAnalysis(response.data.analysis);
      setMessage("Resume analyzed successfully.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to analyze resume.");
    } finally { setLoading(false); }
  };

  const reset = () => {
    setFile(null); setAnalysis(null); setMessage("");
    if (inputRef.current) inputRef.current.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const exportReport = () => {
    if (!analysis) return;
    const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const list = (items) => items?.length ? "<ul>" + items.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : "<p>None reported.</p>";
    const rows = (analysis.sections || []).map((s) => "<tr><td>" + esc(s.name) + "</td><td>" + esc(s.status) + "</td><td>" + esc(s.score) + "/100</td><td>" + esc(s.feedback) + (s.recommendations?.length ? "<ul>" + s.recommendations.map((item) => "<li>" + esc(item) + "</li>").join("") + "</ul>" : "") + "</td></tr>").join("");
    const rewrites = (analysis.rewrittenBulletPoints || []).map((x) => "<article><p><b>Original:</b> " + esc(x.original) + "</p><p><b>Suggested:</b> " + esc(x.improved) + "</p><p>" + esc(x.reason) + "</p></article>").join("");
    const scores = Object.entries(analysis.scoreBreakdown || {}).map(([k, v]) => "<li><b>" + esc(k) + ":</b> " + esc(v) + "/100</li>").join("");
    const html = "<!doctype html><html><head><meta charset='utf-8'><title>Resume Analysis Report</title><style>body{font:14px Arial;color:#25212a;max-width:850px;margin:36px auto;padding:0 24px;line-height:1.55}h1,h2{color:#670D2F}h1{border-bottom:3px solid #F1D5E0;padding-bottom:12px}section{margin:24px 0}article{background:#FFFBFC;border:1px solid #F1D5E0;padding:12px;margin:10px 0;border-radius:8px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ddd;padding:8px;text-align:left}th{background:#FFF0F5}.score{font-size:34px;font-weight:bold;color:#A53860}.muted{color:#666;font-size:12px}@media print{body{margin:12mm auto}.no-print{display:none}}</style></head><body><h1>Resume Analysis Report</h1><p class='muted'>InterviewPath AI · " + esc(new Date().toLocaleString()) + "</p><p class='score'>" + esc(analysis.atsScore) + "/100 ATS readiness estimate</p><section><h2>Score breakdown</h2><ul>" + scores + "</ul></section><section><h2>Section review</h2><table><thead><tr><th>Section</th><th>Status</th><th>Score</th><th>Feedback and recommendations</th></tr></thead><tbody>" + rows + "</tbody></table></section><section><h2>Matched skills</h2>" + list(analysis.skills?.matched || analysis.skillsFound) + "</section><section><h2>Missing skills</h2>" + list(analysis.skills?.missing || analysis.missingKeywords) + "</section><section><h2>Partial skills</h2>" + list(analysis.skills?.partial) + "</section><section><h2>Strengths</h2>" + list(analysis.strengths) + "</section><section><h2>Improvements</h2>" + list(analysis.improvements) + "</section><section><h2>AI bullet rewrites</h2>" + (rewrites || "<p>No safe rewrites identified.</p>") + "</section><section><h2>Action plan</h2>" + list(analysis.actionPlan?.length ? analysis.actionPlan : analysis.suggestions) + "</section><p class='muted'>" + esc(analysis.disclaimer || "AI-generated guidance is an estimate, not a guarantee of any ATS result.") + "</p><button class='no-print' onclick='window.print()'>Print / Save as PDF</button></body></html>";
    const report = window.open("", "_blank");
    if (!report) { setMessage("Allow pop-ups to generate your report, then try again."); return; }
    report.document.open(); report.document.write(html); report.document.close(); report.focus();
    setMessage("Report opened. Choose Save as PDF in the print dialog.");
    setTimeout(() => report.print(), 400);
  };

  const score = Math.max(0, Math.min(100, Number(analysis?.atsScore) || 0));
  const scoreColor = score >= 80 ? "#16803C" : score >= 60 ? "#C06A85" : "#B42318";

  return (
    <main className="h-[100dvh] min-h-0 overflow-hidden bg-[#FFFBFC] text-gray-900">
      <div className="mx-auto flex h-full max-w-7xl flex-col px-4 py-3 sm:px-6 lg:px-8">
        <header className="flex shrink-0 items-center justify-between border-b border-[#F1D5E0] pb-3">
          <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-[#670D2F] transition hover:bg-[#FCE5ED]">
            <FaArrowLeft /> Back
          </button>
          <div className="flex items-center gap-2 rounded-full border border-[#F1D5E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#670D2F]">
            <span className="h-2 w-2 rounded-full bg-[#A53860]" /> AI-powered resume review
          </div>
        </header>

        {!analysis ? (
          <section className="mx-auto flex w-full max-w-5xl flex-1 min-h-0 flex-col justify-center py-3">
            <div className="mb-4 flex shrink-0 flex-col gap-1 text-center">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#3A0519] sm:text-3xl">
                Resume <span className="text-[#A53860]">Analyzer</span>
              </h1>
              <p className="mx-auto max-w-2xl text-sm text-gray-500">
                Check your resume's ATS readiness and see how well it matches your target role.
              </p>
            </div>

            <form onSubmit={analyze} className="grid min-h-0 grid-cols-1 gap-3 rounded-2xl border border-[#F1D5E0] bg-white p-3 shadow-sm md:grid-cols-2 md:p-4">
              <div className="flex min-h-0 flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-[#3A0519]">1. Upload your resume</label>
                  <span className="text-xs text-gray-400">PDF or DOCX · Max 5 MB</span>
                </div>
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={(e) => { e.preventDefault(); setDragging(false); }}
                  onDrop={(e) => { e.preventDefault(); setDragging(false); selectFile(e.dataTransfer.files[0]); }}
                  onClick={() => { if (!file) inputRef.current?.click(); }}
                  className={"flex min-h-[190px] flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition " + (dragging ? "border-[#A53860] bg-[#FFF0F5]" : "border-[#EFB8CA] bg-[#FFFBFC]") + (!file ? " cursor-pointer hover:bg-[#FFF7FA]" : "")}
                >
                  <input ref={inputRef} type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="hidden" onChange={(e) => { selectFile(e.target.files[0]); e.target.value = ""; }} />
                  {!file ? (
                    <>
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FCE5ED] text-xl text-[#A53860]"><FaFilePdf /></div>
                      <p className="text-base font-bold text-[#3A0519]">Drag & drop your resume</p>
                      <p className="mt-1 text-xs text-gray-500">or choose a file from your device</p>
                      <button type="button" onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }} className="mt-4 rounded-lg bg-[#670D2F] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#3A0519]">
                        <FaUpload className="mr-2 inline" /> Browse files
                      </button>
                    </>
                  ) : (
                    <div className="flex w-full items-center gap-3 text-left">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FCE5ED] text-xl text-[#A53860]"><FaFilePdf /></div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#670D2F]">{file.name}</p>
                        <p className="text-xs text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB · Ready to analyze</p>
                      </div>
                      <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); setAnalysis(null); }} className="rounded-lg border border-[#F1D5E0] px-3 py-2 text-xs font-semibold text-[#A53860] hover:bg-[#FFF0F5]">
                        Remove <FaTimes className="ml-1 inline" />
                      </button>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <FaCheckCircle className="shrink-0 text-[#A53860]" />
                  Your resume is used to generate this analysis.
                </div>
              </div>

              <div className="flex min-h-0 flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="jobDescription" className="text-sm font-bold text-[#3A0519]">2. Target job description</label>
                  <span className="text-xs text-gray-400">Optional</span>
                </div>
                <textarea
                  id="jobDescription"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  maxLength={12000}
                  placeholder="Paste the job description here to get a tailored match against required skills and qualifications..."
                  className="min-h-[190px] flex-1 resize-none rounded-xl border border-[#EFB8CA] bg-[#FFFBFC] p-3 text-sm leading-6 text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#A53860] focus:ring-2 focus:ring-[#FCE5ED]"
                />
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>Leave blank for a general resume review.</span>
                  <span>{jobDescription.length}/12,000</span>
                </div>
              </div>

              <div className="flex flex-col justify-center gap-2 rounded-xl bg-[#FFF7FA] px-3 py-2.5 md:col-span-2 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#670D2F]">
                  <span><FaBullseye className="mr-1 inline" /> ATS score</span>
                  <span><FaChartLine className="mr-1 inline" /> Skills matching</span>
                  <span><FaLightbulb className="mr-1 inline" /> Improvement tips</span>
                  <span><FaPen className="mr-1 inline" /> Bullet rewrites</span>
                </div>
                <button type="submit" disabled={loading || !file} className="inline-flex min-w-[190px] items-center justify-center gap-2 rounded-xl bg-[#670D2F] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#3A0519] disabled:cursor-not-allowed disabled:opacity-50">
                  {loading ? <><FaSyncAlt className="animate-spin" /> Analyzing...</> : <>✦ Analyze resume</>}
                </button>
              </div>
              {message && (
                <p role="status" className={"text-center text-sm font-medium md:col-span-2 " + (message.includes("successfully") || message.includes("opened") ? "text-green-700" : "text-red-600")}>
                  {message}
                </p>
              )}
            </form>
            <ResumeHistory />
            <p className="mt-3 shrink-0 text-center text-[11px] text-gray-400">
              AI-generated guidance is an estimate. Review suggestions before updating your resume.
            </p>
          </section>
        ) : (
          <div className="min-h-0 flex-1 overflow-hidden py-3">
            <AnalysisResults analysis={analysis} score={score} scoreColor={scoreColor} onExport={exportReport} onReset={reset} statusMessage={message} />
          </div>
        )}
      </div>
    </main>
  );
}


function ResumeHistory() {
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const response = await api.get("/resume/history", {
          headers: { Authorization: "Bearer " + token },
        });
        if (active) setHistory(response.data.history || []);
      } catch {
        // History is supplementary; keep the analyzer usable if it is unavailable.
      } finally {
        if (active) setLoadingHistory(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  if (loadingHistory || !history.length) return null;
  const previous = history[1];
  const latest = history[0];
  const change = previous ? Number(latest.atsScore) - Number(previous.atsScore) : null;

  return (
    <section className="mt-3 rounded-xl border border-[#F1D5E0] bg-white p-3 shadow-sm">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-[#3A0519]">Your resume history</h2>
          <p className="text-[11px] text-gray-500">Your latest 20 analyses, visible only to your account.</p>
        </div>
        {change !== null && <span className={"rounded-full px-2.5 py-1 text-xs font-bold " + (change > 0 ? "bg-green-50 text-green-700" : change < 0 ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-600")}>
          {change > 0 ? "+" : ""}{change} points since previous analysis
        </span>}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {history.slice(0, 5).map((item) => (
          <article key={item._id} className="min-w-[150px] flex-1 rounded-lg border border-[#F1D5E0] bg-[#FFFBFC] p-2">
            <p className="truncate text-xs font-semibold text-[#670D2F]" title={item.fileName}>{item.fileName}</p>
            <p className="mt-1 text-lg font-extrabold text-[#A53860]">{item.atsScore}<span className="text-[10px] font-medium text-gray-400">/100</span></p>
            <p className="text-[10px] text-gray-500">{new Date(item.createdAt).toLocaleDateString()}</p>
            <p className="mt-1 text-[10px] text-gray-500">{item.hasJobDescription ? "JD matched" : "General review"}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function HeroBenefit({ icon, title, description }) {
  return <div className="flex items-start gap-3"><div className="w-10 h-10 shrink-0 rounded-full bg-[#FCE5ED] text-[#A53860] flex items-center justify-center">{icon}</div><div><h3 className="font-bold text-sm">{title}</h3><p className="text-xs text-gray-500 mt-1">{description}</p></div></div>;
}
function FeatureCard({ icon, title, description }) {
  return <div className="border border-[#F1D5E0] rounded-2xl p-5 bg-white"><div className="w-11 h-11 rounded-xl bg-[#FCE5ED] text-[#A53860] flex items-center justify-center">{icon}</div><h3 className="font-bold mt-4">{title}</h3><p className="text-sm text-gray-500 mt-2 leading-relaxed">{description}</p></div>;
}
function TagSection({ title, items = [], tone = "default" }) {
  const tones = { green: "bg-green-50 border-green-200 text-green-800", red: "bg-red-50 border-red-200 text-red-800", amber: "bg-amber-50 border-amber-200 text-amber-800", default: "bg-[#FFF0F5] border-[#F1D5E0] text-[#670D2F]" };
  return <div className="border border-[#F1D5E0] rounded-2xl p-5 bg-white"><h4 className="font-bold mb-3">{title} <span className="text-xs text-gray-400">({items.length})</span></h4><div className="flex flex-wrap gap-2">{items.length ? items.map((item, i) => <span key={i} className={"px-3 py-1.5 border rounded-full text-xs font-medium " + tones[tone]}>{item}</span>) : <p className="text-sm text-gray-400">No items identified.</p>}</div></div>;
}
function ListSection({ title, icon, items = [] }) {
  return <div className={card}><div className="flex items-center gap-3 mb-4"><div className={iconBox}>{icon}</div><h3 className="text-xl font-bold">{title}</h3></div>{items.length ? <ul className="space-y-3">{items.map((item, i) => <li key={i} className="flex gap-3 text-sm text-gray-600 leading-6"><FaCheckCircle className="text-[#A53860] mt-1 shrink-0" />{item}</li>)}</ul> : <p className="text-sm text-gray-400">No items identified.</p>}</div>;
}
function AnalysisResults({ analysis, score, scoreColor, onExport, onReset, statusMessage }) {
  const [activeTab, setActiveTab] = useState("overview");
  const breakdown = analysis.scoreBreakdown || {};
  const skills = analysis.skills || { matched: analysis.skillsFound || [], missing: analysis.missingKeywords || [], partial: [] };
  const sections = analysis.sections || [];
  const rewrites = analysis.rewrittenBulletPoints || [];
  const actions = analysis.actionPlan?.length ? analysis.actionPlan : analysis.suggestions || [];
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "skills", label: "Skills" },
    { id: "sections", label: "Section review" },
    { id: "rewrites", label: "Rewrites" },
    { id: "actions", label: "Action plan" },
  ];
  const compactList = (items, limit = 4) => (items || []).slice(0, limit);
  const moreCount = (items, limit = 4) => Math.max(0, (items || []).length - limit);

  return (
    <section className="mx-auto flex h-full max-w-6xl flex-col overflow-hidden">
      <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold text-[#3A0519] sm:text-2xl">Resume analysis</h2>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><p className="text-xs text-gray-500">Your AI-generated review is ready.</p>{statusMessage && <p role="status" className="text-[11px] font-medium text-green-700">{statusMessage}</p>}</div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button onClick={onExport} className="rounded-lg bg-[#670D2F] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#3A0519]"><FaDownload className="mr-1.5 inline" /> Export report</button>
          <button onClick={onReset} className="rounded-lg border border-[#F1D5E0] bg-white px-3 py-2 text-xs font-semibold text-[#670D2F] transition hover:bg-[#FFF0F5]"><FaSyncAlt className="mr-1.5 inline" /> New analysis</button>
        </div>
      </div>

      <nav aria-label="Resume analysis sections" className="mb-3 flex shrink-0 gap-1 overflow-x-auto rounded-xl border border-[#F1D5E0] bg-white p-1">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} aria-current={activeTab === tab.id ? "page" : undefined} className={"whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition " + (activeTab === tab.id ? "bg-[#670D2F] text-white" : "text-[#670D2F] hover:bg-[#FFF0F5]")}>
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-[#F1D5E0] bg-white p-3 sm:p-4">
        {activeTab === "overview" && (
          <div className="grid h-full min-h-0 grid-cols-1 gap-3 md:grid-cols-[0.72fr_1.28fr]">
            <div className="flex min-h-0 flex-col items-center justify-center rounded-xl bg-[#FFFBFC] p-3">
              <p className="text-sm font-bold text-[#3A0519]">ATS readiness estimate</p>
              <div className="my-3 flex h-32 w-32 items-center justify-center rounded-full" style={{ background: "conic-gradient(" + scoreColor + " " + score * 3.6 + "deg, #FCE5ED " + score * 3.6 + "deg)" }}>
                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white">
                  <span className="text-4xl font-extrabold text-[#3A0519]">{score}</span>
                  <span className="text-xs text-gray-500">out of 100</span>
                </div>
              </div>
              <p className="text-sm font-bold" style={{ color: scoreColor }}>{score >= 80 ? "Strong foundation" : score >= 60 ? "Room to improve" : "Needs attention"}</p>
              <p className="mt-1 text-center text-[11px] text-gray-400">An AI estimate, not an ATS guarantee.</p>
            </div>
            <div className="flex min-h-0 flex-col justify-center gap-3">
              <h3 className="text-sm font-bold text-[#3A0519]">Score breakdown</h3>
              {["keywords", "skills", "experience", "formatting", "sections"].map((key) => {
                const value = Math.max(0, Math.min(100, Number(breakdown[key]) || 0));
                return <div key={key}>
                  <div className="mb-1 flex justify-between text-xs"><span className="font-medium capitalize text-gray-600">{key}</span><span className="font-bold text-[#670D2F]">{value}/100</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860]" style={{ width: value + "%" }} /></div>
                </div>;
              })}
              {analysis.jobMatch && <div className="mt-1 rounded-xl border border-[#F1D5E0] bg-[#FFF7FA] p-3">
                <div className="flex items-center justify-between gap-2"><h4 className="text-xs font-bold text-[#3A0519]">Job description match</h4><span className="text-lg font-extrabold text-[#A53860]">{analysis.jobMatch.score}/100</span></div>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-600">{analysis.jobMatch.summary}</p>
              </div>}
            </div>
          </div>
        )}

        {activeTab === "skills" && (
          <div className="grid h-full min-h-0 grid-cols-1 gap-3 md:grid-cols-3">
            <CompactTagSection title="Matched skills" items={skills.matched} tone="green" />
            <CompactTagSection title="Partially matched" items={skills.partial} tone="amber" />
            <CompactTagSection title="Missing skills" items={skills.missing} tone="red" />
            {analysis.jobMatch && <div className="rounded-xl border border-[#F1D5E0] bg-[#FFFBFC] p-3 md:col-span-3">
              <h3 className="mb-2 text-xs font-bold text-[#3A0519]">Job description keywords</h3>
              <div className="grid grid-cols-2 gap-3">
                <CompactTagSection title="Matched keywords" items={analysis.jobMatch.matchedKeywords} tone="green" />
                <CompactTagSection title="Missing keywords" items={analysis.jobMatch.missingKeywords} tone="red" />
              </div>
              {analysis.jobMatch.requirementBreakdown?.length > 0 && (
                <div className="mt-3">
                  <h4 className="mb-2 text-xs font-bold text-[#3A0519]">Requirement-by-requirement evidence</h4>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {analysis.jobMatch.requirementBreakdown.map((item, index) => (
                      <article key={item.requirement + index} className="rounded-lg border border-[#F1D5E0] bg-white p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-[#3A0519]">{item.requirement}</p>
                          <span className={"rounded-full px-2 py-1 text-[10px] font-bold " + (item.status === "Matched" ? "bg-green-50 text-green-700" : item.status === "Partial" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700")}>{item.status}</span>
                        </div>
                        <p className="mt-1 text-[10px] text-gray-400">{item.priority} qualification</p>
                        {item.evidence && <p className="mt-1 text-xs leading-5 text-gray-600">Resume evidence: {item.evidence}</p>}
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>}
          </div>
        )}

        {activeTab === "sections" && (
          <div className="grid h-full min-h-0 grid-cols-1 content-start gap-2 sm:grid-cols-2">
            {sections.length ? sections.slice(0, 4).map((section, i) => (
              <article key={section.name + i} className="min-w-0 rounded-xl border border-[#F1D5E0] bg-[#FFFBFC] p-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-xs font-bold text-[#3A0519]">{section.name}</h3>
                  <span className="shrink-0 rounded-full bg-[#FCE5ED] px-2 py-1 text-[10px] font-semibold text-[#670D2F]">{section.status} · {section.score}/100</span>
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-600">{section.feedback}</p>
                {section.recommendations?.length > 0 && <p className="mt-1 line-clamp-2 text-[11px] text-[#A53860]">{section.recommendations.slice(0, 2).join(" · ")}</p>}
              </article>
            )) : <p className="text-sm text-gray-500">No section review returned.</p>}
            {sections.length > 4 && <p className="text-[11px] text-gray-400 sm:col-span-2">Showing 4 of {sections.length} sections. Export the report for the complete review.</p>}
          </div>
        )}

        {activeTab === "rewrites" && (
          <div className="grid h-full min-h-0 grid-cols-1 content-start gap-2 md:grid-cols-2">
            {rewrites.length ? rewrites.slice(0, 2).map((item, i) => (
              <article key={i} className="min-w-0 rounded-xl border border-[#F1D5E0] bg-[#FFFBFC] p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-gray-400">Original</p>
                <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-600">{item.original}</p>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-wide text-[#A53860]">Suggested rewrite</p>
                <p className="mt-1 line-clamp-2 text-xs font-medium leading-5 text-[#3A0519]">{item.improved}</p>
                <p className="mt-1 line-clamp-1 text-[11px] text-gray-500">{item.reason}</p>
              </article>
            )) : <p className="text-sm text-gray-500">No safe bullet rewrites identified. Add detailed factual project or experience bullets to receive suggestions.</p>}
            {rewrites.length > 2 && <p className="text-[11px] text-gray-400 md:col-span-2">Showing 2 of {rewrites.length} rewrites. Export the report for all suggestions.</p>}
            <p className="self-end text-[11px] text-gray-400 md:col-span-2">Only use suggested statements that accurately reflect your work.</p>
          </div>
        )}

        {activeTab === "actions" && (
          <div className="grid h-full min-h-0 grid-cols-1 content-start gap-2 sm:grid-cols-2">
            {actions.length ? actions.slice(0, 4).map((item, i) => (
              <div key={i} className="flex min-w-0 items-start gap-3 rounded-xl border border-[#F1D5E0] bg-[#FFFBFC] p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FCE5ED] text-xs font-bold text-[#A53860]">{i + 1}</span>
                <p className="line-clamp-3 text-xs leading-5 text-gray-700">{item}</p>
              </div>
            )) : <p className="text-sm text-gray-500">No action items returned.</p>}
            {actions.length > 4 && <p className="text-[11px] text-gray-400 sm:col-span-2">Showing 4 of {actions.length} actions. Export the report for the complete plan.</p>}
            <p className="text-[11px] leading-4 text-gray-400 sm:col-span-2">{analysis.disclaimer || "AI-generated guidance is an estimate and does not guarantee an ATS result. Verify all suggested edits."}</p>
          </div>
        )}
      </div>
    </section>
  );
}

function CompactTagSection({ title, items = [], tone = "default" }) {
  const tones = {
    green: "border-green-200 bg-green-50 text-green-800",
    red: "border-red-200 bg-red-50 text-red-800",
    amber: "border-amber-200 bg-amber-50 text-amber-800",
    default: "border-[#F1D5E0] bg-[#FFF0F5] text-[#670D2F]",
  };
  const visible = (items || []).slice(0, 12);
  const remaining = Math.max(0, (items || []).length - visible.length);
  return (
    <section className="min-h-0 rounded-xl border border-[#F1D5E0] bg-[#FFFBFC] p-3">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold text-[#3A0519]">{title}</h3>
        <span className="text-[10px] text-gray-400">{(items || []).length}</span>
      </div>
      <div className="flex flex-wrap content-start gap-1.5">
        {visible.length ? visible.map((item, i) => <span key={i} className={"rounded-full border px-2 py-1 text-[10px] font-medium " + tones[tone]}>{item}</span>) : <span className="text-xs text-gray-400">None identified.</span>}
        {remaining > 0 && <span className="rounded-full border border-[#F1D5E0] bg-white px-2 py-1 text-[10px] font-semibold text-[#670D2F]">+{remaining} more</span>}
      </div>
    </section>
  );
}

export default ResumeAnalyzer;
