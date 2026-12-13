import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaFileAlt, FaMicrophone, FaArrowUp, FaArrowDown, FaMinus, FaRedo } from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import api from "../api/axios";

const formatDate = (value) => new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const scoreTone = (score) => score >= 75 ? "text-emerald-700 bg-emerald-50" : score >= 55 ? "text-amber-700 bg-amber-50" : "text-rose-700 bg-rose-50";

function Delta({ current, previous }) {
  if (previous === undefined || previous === null) return <span className="text-xs text-gray-400">First recorded result</span>;
  const difference = Number(current || 0) - Number(previous || 0);
  const Icon = difference > 0 ? FaArrowUp : difference < 0 ? FaArrowDown : FaMinus;
  return <span className={`inline-flex items-center gap-1 text-xs font-bold ${difference > 0 ? "text-emerald-700" : difference < 0 ? "text-rose-700" : "text-gray-500"}`}><Icon /> {difference > 0 ? "+" : ""}{difference} points vs previous</span>;
}

function HistorySection({ title, icon: Icon, items, kind }) {
  if (!items.length) return <section className="rounded-2xl border border-[#F1D5E0] bg-white p-6"><div className="flex items-center gap-3"><span className="rounded-xl bg-[#FFF0F5] p-3 text-[#670D2F]"><Icon /></span><h2 className="text-lg font-extrabold text-[#3A0519]">{title}</h2></div><p className="mt-5 text-sm text-gray-500">No saved {kind} yet. Complete an activity to start building your history.</p></section>;
  return <section className="rounded-2xl border border-[#F1D5E0] bg-white p-5"><div className="mb-5 flex items-center gap-3"><span className="rounded-xl bg-[#FFF0F5] p-3 text-[#670D2F]"><Icon /></span><div><h2 className="text-lg font-extrabold text-[#3A0519]">{title}</h2><p className="text-xs text-gray-500">Latest {items.length} saved records</p></div></div><div className="space-y-3">{items.map((item,index)=>{const previous=items[index+1];return <article key={item.id} className="rounded-xl border border-[#F7E8EE] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-bold text-[#3A0519]">{kind==="resume" ? item.title : [item.company,item.role].filter(Boolean).join(" · ") || item.role}</h3><p className="mt-1 text-xs text-gray-500">{formatDate(item.createdAt)}{kind==="interview" ? ` · ${item.type} · ${item.difficulty}` : item.jobMatch ? " · Job description matched" : " · General resume review"}</p></div><div className="text-right"><span className={`rounded-full px-3 py-1 text-sm font-extrabold ${scoreTone(item.score)}`}>{item.score ?? 0}/100</span><div className="mt-2"><Delta current={item.score} previous={previous?.score}/></div></div></div>{kind==="resume" ? <div className="mt-4 grid gap-3 sm:grid-cols-2"><div><p className="text-xs font-bold uppercase tracking-wide text-[#A53860]">Skills found</p><p className="mt-1 text-sm text-gray-600">{item.skills.slice(0,6).join(", ") || "No skills recorded"}</p></div><div><p className="text-xs font-bold uppercase tracking-wide text-[#A53860]">Missing keywords</p><p className="mt-1 text-sm text-gray-600">{item.gaps.slice(0,6).join(", ") || "No gaps recorded"}</p></div></div> : <div className="mt-4 grid gap-3 sm:grid-cols-3">{[["Technical",item.technical],["Problem solving",item.problemSolving],["Communication",item.communication]].map(([label,value])=><div key={label} className="rounded-lg bg-[#FFF7FA] p-3"><p className="text-xs text-gray-500">{label}</p><strong className="text-lg text-[#670D2F]">{value ?? 0}/10</strong></div>)}</div>}{kind==="interview" && item.weakAreas?.length>0 && <p className="mt-3 text-xs text-gray-500">Focus next: {item.weakAreas.slice(0,4).join(", ")}</p>}</article>})}</div></section>;
}

export default function PreparationHistory() {
  const [data,setData]=useState({resumes:[],interviews:[]});
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [filter,setFilter]=useState("all");
  const load=async()=>{setLoading(true);setError("");try{const response=await api.get("/placement-intelligence/history");setData(response.data.data || {resumes:[],interviews:[]});}catch(err){setError(err.response?.data?.message || "Could not load your preparation history.");}finally{setLoading(false);}};
  useEffect(()=>{load();},[]);
  const summary=useMemo(()=>({resumeCount:data.resumes.length,interviewCount:data.interviews.length,latestResume:data.resumes[0]?.score,latestInterview:data.interviews[0]?.score}),[data]);
  return <DashboardLayout title="Preparation History" subtitle="Track how your resume and mock interview performance change over time.">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><Link to="/placement-readiness" className="text-sm font-bold text-[#670D2F] hover:underline">← Placement readiness</Link><button onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-[#EBC7D6] px-4 py-2 text-sm font-bold text-[#670D2F] disabled:opacity-50"><FaRedo/> Refresh</button></div>
    {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}
    {loading ? <div className="grid gap-4 md:grid-cols-2"><div className="h-48 animate-pulse rounded-2xl bg-white"/><div className="h-48 animate-pulse rounded-2xl bg-white"/></div> : <>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[["Resume analyses",summary.resumeCount],["Mock interviews",summary.interviewCount],["Latest resume score",summary.latestResume ?? "—"],["Latest interview score",summary.latestInterview ?? "—"]].map(([label,value])=><div key={label} className="rounded-2xl border border-[#F1D5E0] bg-white p-5"><p className="text-xs font-semibold text-gray-500">{label}</p><strong className="mt-2 block text-3xl text-[#670D2F]">{value}</strong></div>)}</div>
      <div className="mb-5 flex flex-wrap gap-2">{[["all","All activity"],["resume","Resume"],["interview","Mock interviews"]].map(([value,label])=><button key={value} onClick={()=>setFilter(value)} className={`rounded-full px-4 py-2 text-sm font-bold ${filter===value ? "bg-[#670D2F] text-white" : "border border-[#EBC7D6] bg-white text-[#670D2F]"}`}>{label}</button>)}</div>
      <div className="grid items-start gap-5 xl:grid-cols-2">{filter!=="interview" && <HistorySection title="Resume analysis history" icon={FaFileAlt} items={data.resumes} kind="resume"/>}{filter!=="resume" && <HistorySection title="Mock interview history" icon={FaMicrophone} items={data.interviews} kind="interview"/>}</div>
      <p className="mt-5 text-xs text-gray-400">Scores are historical AI-generated preparation indicators. They are useful for tracking progress, not guarantees of ATS results or hiring outcomes.</p>
    </>}
  </DashboardLayout>;
}
