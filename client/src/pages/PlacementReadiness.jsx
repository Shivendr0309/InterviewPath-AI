import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowUp, FaBullseye, FaCheckCircle, FaClock, FaCode, FaFileAlt, FaMicrophone, FaRedo, FaRoute } from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import api from "../api/axios";

const icons = { resume: FaFileAlt, coding: FaCode, interview: FaMicrophone, study: FaRoute, skills: FaBullseye };
const dateLabel = (value) => value ? new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "Not scheduled";

function ScoreCard({ item, name }) {
  return <article className="rounded-2xl border border-[#F1D5E0] bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between gap-2"><p className="text-sm font-semibold text-[#3A0519]">{name}</p><span className="text-xs font-bold text-[#A53860]">{item.weight}% weight</span></div>
    <div className="mt-4 flex items-end justify-between"><strong className="text-3xl text-[#670D2F]">{item.available ? item.score : "—"}<small className="text-sm text-gray-400">{item.available ? "/100" : ""}</small></strong><span className="text-xs text-gray-500">{item.label}</span></div>
    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860]" style={{ width: item.available ? `${item.score}%` : "0%" }} /></div>
    <p className="mt-2 text-xs text-gray-500">{item.available ? "Based on your saved activity" : "Complete this activity to establish your score"}</p>
  </article>;
}

function PlacementReadiness() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assistantQuestion, setAssistantQuestion] = useState("");
  const [assistantAnswer, setAssistantAnswer] = useState("");
  const [assistantLoading, setAssistantLoading] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const response = await api.get("/placement-intelligence"); setData(response.data.data); }
    catch (err) { setError(err.response?.data?.message || "Could not load placement insights."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const updateMission = async (mission, status) => {
    try {
      await api.patch(`/placement-intelligence/missions/${encodeURIComponent(mission.id)}`, { status });
      setData((current) => ({ ...current, missions: current.missions.map((item) => item.id === mission.id ? { ...item, status, completedAt: status === "completed" ? new Date().toISOString() : null } : item) }));
    } catch (err) { setError(err.response?.data?.message || "Could not update mission."); }
  };

  const askAssistant = async (event) => {
    event.preventDefault();
    if (!assistantQuestion.trim()) return;
    setAssistantLoading(true); setAssistantAnswer("");
    try {
      const response = await api.post("/placement-intelligence/assistant", { question: assistantQuestion.trim() });
      setAssistantAnswer(response.data.answer || "No answer was returned.");
    } catch (err) { setAssistantAnswer(err.response?.data?.message || "The assistant is unavailable right now."); }
    finally { setAssistantLoading(false); }
  };

  return <DashboardLayout title="Placement Readiness" subtitle="A data-backed view of your preparation, skill gaps and next best actions.">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-4"><Link to="/dashboard" className="text-sm font-semibold text-[#670D2F] hover:underline">← Dashboard</Link><Link to="/preparation-history" className="text-sm font-semibold text-[#670D2F] hover:underline">View preparation history →</Link><Link to="/placement-analytics" className="text-sm font-semibold text-[#670D2F] hover:underline">Performance analytics →</Link></div><button onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-[#EBC7D6] px-4 py-2.5 text-sm font-semibold text-[#670D2F] disabled:opacity-50"><FaRedo /> Refresh insights</button></div>
    {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}<button onClick={load} className="ml-3 font-bold underline">Retry</button></div>}
    {loading ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{[1,2,3,4].map((x)=><div key={x} className="h-40 animate-pulse rounded-2xl bg-white border border-[#F1D5E0]"/>)}</div> : data && <>
      <section className="mb-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="rounded-3xl bg-[#3A0519] p-7 text-white shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#EF88AD]">Your placement readiness</p>
          <div className="mt-3 flex flex-wrap items-end gap-3"><strong className="text-6xl font-black tabular-nums">{data.score}</strong><span className="pb-2 text-white/60">/ 100</span><span className="mb-3 rounded-full bg-white/10 px-3 py-1 text-xs font-bold">{data.level}</span></div>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">A weighted progress indicator from your latest resume, coding submissions, mock interviews and study-plan completion. Missing activity is not treated as a perfect score.</p>
          <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[#EF88AD]" style={{width:`${data.score}%`}}/></div>
        </div>
        <div className="rounded-3xl border border-[#F1D5E0] bg-white p-6"><p className="text-sm font-bold text-[#3A0519]">Preparation snapshot</p><div className="mt-5 space-y-4 text-sm"><div className="flex justify-between"><span className="text-gray-500">Accepted submissions</span><strong>{data.components.coding.accepted}/{data.components.coding.total}</strong></div><div className="flex justify-between"><span className="text-gray-500">Mock interviews</span><strong>{data.components.interviews.sessions}</strong></div><div className="flex justify-between"><span className="text-gray-500">Study tasks done</span><strong>{data.components.consistency.completedTasks}/{data.components.consistency.totalTasks}</strong></div><div className="flex justify-between"><span className="text-gray-500">Coding acceptance</span><strong>{data.components.coding.acceptanceRate}%</strong></div></div></div>
      </section>
      <section className="mb-8"><div className="mb-4"><h2 className="text-xl font-extrabold text-[#3A0519]">Readiness breakdown</h2><p className="mt-1 text-sm text-gray-500">Weights: resume 30%, coding 30%, interviews 30%, consistency 10%.</p></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><ScoreCard item={data.components.resume} name="Resume strength"/><ScoreCard item={data.components.coding} name="Coding performance"/><ScoreCard item={data.components.interviews} name="Interview performance"/><ScoreCard item={data.components.consistency} name="Study consistency"/></div></section>
      <section className="mb-8 rounded-2xl border border-[#F1D5E0] bg-white p-5">
        <div className="mb-5"><h2 className="text-xl font-extrabold text-[#3A0519]">DSA progress tracker</h2><p className="mt-1 text-sm text-gray-500">Your submitted coding activity, solved-problem breadth and topic-wise performance.</p></div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-[#FFF7FA] p-4"><p className="text-xs text-gray-500">Unique problems solved</p><strong className="mt-1 block text-2xl text-[#670D2F]">{data.codingProgress.solvedProblems}</strong></div>
          <div className="rounded-xl bg-[#FFF7FA] p-4"><p className="text-xs text-gray-500">Submissions (all time)</p><strong className="mt-1 block text-2xl text-[#670D2F]">{data.codingProgress.totalAttempts}</strong></div>
          <div className="rounded-xl bg-[#FFF7FA] p-4"><p className="text-xs text-gray-500">Active coding days · last 7</p><strong className="mt-1 block text-2xl text-[#670D2F]">{data.codingProgress.activeDaysLast7}/7</strong></div>
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div><h3 className="mb-3 text-sm font-bold text-[#3A0519]">Last 7 days activity</h3>
            <div className="flex h-32 items-end gap-2 border-b border-[#F1D5E0] pb-2">
              {data.codingProgress.dailyActivity.map((day) => {
                const maxAttempts = Math.max(1, ...data.codingProgress.dailyActivity.map((item) => item.attempts));
                return <div key={day.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"><span className="text-[10px] font-semibold text-[#670D2F]">{day.attempts || ""}</span><div title={`${day.date}: ${day.attempts} submissions`} className="w-full max-w-10 rounded-t-md bg-[#A53860]" style={{height: day.attempts ? `${Math.max(8, day.attempts / maxAttempts * 78)}%` : "3px"}}/><span className="text-[10px] text-gray-400">{new Date(day.date+"T00:00:00").toLocaleDateString(undefined,{weekday:"short"})}</span></div>
              })}
            </div>
          </div>
          <div><h3 className="mb-3 text-sm font-bold text-[#3A0519]">Topic-wise performance</h3>
            {data.codingProgress.topics.length ? <div className="space-y-3">{data.codingProgress.topics.slice(0,6).map((topic) => <div key={topic.topic}><div className="mb-1 flex items-center justify-between gap-2 text-xs"><strong className="text-[#3A0519]">{topic.topic}</strong><span className="text-gray-500">{topic.accepted}/{topic.attempts} accepted · {topic.acceptanceRate}%</span></div><div className="h-2 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860]" style={{width:`${topic.acceptanceRate}%`}}/></div></div>)}</div> : <p className="text-sm text-gray-500">Submit coding problems to build your topic-wise progress.</p>}
          </div>
        </div>
        <Link to="/coding-practice" className="mt-5 inline-block text-sm font-bold text-[#670D2F] hover:underline">Continue DSA practice →</Link>
      </section>
      <section className="mb-8 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5"><h2 className="text-lg font-extrabold text-[#3A0519]">Skill gaps to address</h2><p className="mt-1 text-xs text-gray-500">Derived from your resume analysis, mock interviews and coding history.</p>
          <div className="mt-5 space-y-4"><div><h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#A53860]">Resume keywords</h3>{data.gaps.missingKeywords.length ? <div className="flex flex-wrap gap-2">{data.gaps.missingKeywords.map((x)=><span key={x} className="rounded-full bg-[#FFF0F5] px-3 py-1.5 text-xs font-semibold text-[#670D2F]">{x}</span>)}</div> : <p className="text-sm text-gray-500">No missing keywords recorded in your latest analysis.</p>}</div>
          <div><h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#A53860]">Interview weak areas</h3>{data.gaps.weakInterviewAreas.length ? <ul className="list-inside list-disc space-y-1 text-sm text-gray-700">{data.gaps.weakInterviewAreas.map((x)=><li key={x}>{x}</li>)}</ul> : <p className="text-sm text-gray-500">Complete mock interviews to identify weak areas.</p>}</div>
          <div><h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[#A53860]">Coding topics needing practice</h3>{data.gaps.weakTopics.length ? <div className="space-y-2">{data.gaps.weakTopics.map((x)=><div key={x.topic} className="flex items-center justify-between rounded-xl bg-[#FFF7FA] p-3 text-sm"><strong>{x.topic}</strong><span className="text-xs text-[#A53860]">{x.acceptanceRate}% accepted · {x.attempts} attempts</span></div>)}</div> : <p className="text-sm text-gray-500">Not enough repeated attempts to flag a topic yet.</p>}</div></div>
        </div>
        <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5"><h2 className="text-lg font-extrabold text-[#3A0519]">Upcoming application deadlines</h2><div className="mt-4 space-y-3">{data.upcoming.length ? data.upcoming.map((x,i)=><div key={`${x.companyName}-${i}`} className="rounded-xl border border-[#F7E8EE] p-3"><div className="flex items-center justify-between gap-2"><strong className="text-sm text-[#3A0519]">{x.companyName}</strong><span className="text-xs text-gray-500">{dateLabel(x.deadline)}</span></div><p className="mt-1 text-xs text-gray-500">{x.role}</p>{x.nextAction && <p className="mt-2 text-xs text-[#670D2F]">Next: {x.nextAction}{x.nextActionDate ? ` · ${dateLabel(x.nextActionDate)}` : ""}</p>}</div>) : <p className="text-sm text-gray-500">No upcoming deadlines in your application tracker.</p>}</div><Link to="/applications" className="mt-4 inline-block text-sm font-bold text-[#670D2F] hover:underline">Manage applications →</Link></div>
      </section>
      <section><div className="mb-4"><h2 className="text-xl font-extrabold text-[#3A0519]">Your next best actions</h2><p className="mt-1 text-sm text-gray-500">Suggested from the activity currently available in your account.</p></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{data.missions.map((mission)=>{const Icon=icons[mission.id] || FaCheckCircle;return <article key={mission.id} className="rounded-2xl border border-[#F1D5E0] bg-white p-5"><div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#670D2F]"><Icon/></span><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${mission.priority==="High"?"bg-rose-50 text-rose-700":"bg-amber-50 text-amber-700"}`}>{mission.priority} priority</span></div><h3 className="mt-4 font-extrabold text-[#3A0519]">{mission.title}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-gray-500">{mission.detail}</p><div className="mt-4 flex flex-wrap items-center justify-between gap-3">{mission.status === "completed" ? <span className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700"><FaCheckCircle/> Completed today</span> : <Link to={mission.href} className="inline-flex items-center gap-2 text-sm font-bold text-[#670D2F] hover:underline">{mission.action}<FaArrowUp className="rotate-45"/></Link>}<button onClick={() => updateMission(mission, mission.status === "completed" ? "pending" : "completed")} className="rounded-lg border border-[#EBC7D6] px-3 py-2 text-xs font-bold text-[#670D2F] hover:bg-[#FFF7FA]">{mission.status === "completed" ? "Undo" : "Mark complete"}</button></div></article>})}</div></section>
      <section className="mt-8 rounded-2xl border border-[#F1D5E0] bg-white p-5">
        <div className="mb-4"><h2 className="text-xl font-extrabold text-[#3A0519]">Readiness progress history</h2><p className="mt-1 text-sm text-gray-500">Your daily saved readiness snapshots. A point is recorded when this page refreshes each day.</p></div>
        {data.history?.length ? <div className="flex h-48 items-end gap-2 overflow-x-auto border-b border-[#F1D5E0] pb-2">{data.history.map((point) => <div key={point.date} className="flex min-w-10 flex-1 flex-col items-center justify-end gap-2"><span className="text-[11px] font-bold text-[#670D2F]">{point.score}</span><div title={`${point.date}: ${point.score}/100`} className="w-full max-w-12 rounded-t-lg bg-[#A53860]" style={{height:`${Math.max(4,point.score)}%`}}/><span className="text-[10px] text-gray-400">{new Date(point.date+"T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short"})}</span></div>)}</div> : <p className="text-sm text-gray-500">Your trend will appear as daily snapshots are collected.</p>}
      </section>
      <section className="mt-6 rounded-2xl border border-[#F1D5E0] bg-white p-5">
        <div className="mb-4"><h2 className="text-xl font-extrabold text-[#3A0519]">AI Placement Assistant</h2><p className="mt-1 text-sm text-gray-500">Ask for a study strategy, interview practice plan, resume priorities or help deciding what to focus on next. Answers use your saved InterviewPath activity.</p></div>
        <form onSubmit={askAssistant} className="flex flex-col gap-3 sm:flex-row">
          <input value={assistantQuestion} onChange={(event)=>setAssistantQuestion(event.target.value)} maxLength={2000} placeholder="e.g. What should I focus on this week to improve my readiness?" className="min-w-0 flex-1 rounded-xl border border-[#EBC7D6] px-4 py-3 text-sm outline-none focus:border-[#A53860]" />
          <button type="submit" disabled={assistantLoading || !assistantQuestion.trim()} className="rounded-xl bg-[#670D2F] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">{assistantLoading ? "Thinking..." : "Ask assistant"}</button>
        </form>
        {assistantAnswer && <div className="mt-4 whitespace-pre-wrap rounded-xl bg-[#FFF7FA] p-4 text-sm leading-7 text-gray-700">{assistantAnswer}</div>}
      </section>
      <p className="mt-7 text-xs text-gray-400"><FaClock className="mr-1 inline"/> Updated {new Date(data.generatedAt).toLocaleString()} · This is a preparation indicator, not a prediction of hiring outcomes.</p>
    </>}
  </DashboardLayout>;
}
export default PlacementReadiness;
