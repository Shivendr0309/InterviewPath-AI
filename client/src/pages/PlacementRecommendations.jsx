import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight, FaBullseye, FaBuilding, FaRedo } from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import api from "../api/axios";

function PlacementRecommendations() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("best");

  const load = async () => {
    setLoading(true); setError("");
    try { const response = await api.get("/placement-recommendations"); setData(response.data.data); }
    catch (err) { setError(err.response?.data?.message || "Could not load recommendations."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const recommendations = useMemo(() => {
    const filtered = (data?.recommendations || []).filter((item) => (item.company + " " + item.role + " " + item.industry).toLowerCase().includes(query.toLowerCase()));
    return filtered.sort((a,b) => sort === "gaps" ? b.missingSkills.length-a.missingSkills.length : b.score-a.score);
  }, [data, query, sort]);

  return <DashboardLayout title="Smart Placement Recommendations" subtitle="Prioritize roles and companies using evidence from your preparation activity.">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><Link to="/placement-readiness" className="text-sm font-bold text-[#670D2F] hover:underline">← Placement readiness</Link><button onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-[#EBC7D6] px-4 py-2.5 text-sm font-bold text-[#670D2F] disabled:opacity-50"><FaRedo/> Refresh matches</button></div>
    <section className="mb-6 rounded-3xl bg-[#3A0519] p-6 text-white sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-[#EF88AD]">Career intelligence</p><h1 className="mt-2 text-2xl font-black sm:text-3xl">Find your strongest role matches.</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">Matches combine recorded skills, company requirements and your latest readiness snapshot. Missing evidence becomes a practical next step.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{[["Role matches",data?.summary.recommendations ?? "—"],["Companies",data?.summary.companies ?? "—"],["Readiness",data ? data.summary.readinessScore+"/100" : "—"],["Evidence items",data?.summary.evidenceItems ?? "—"]].map(([label,value])=><div key={label} className="rounded-xl bg-white/10 p-3"><strong className="block text-2xl">{value}</strong><span className="text-xs text-white/65">{label}</span></div>)}</div>
    </section>
    <div className="mb-5 flex flex-col gap-3 sm:flex-row"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search company, role or industry..." className="min-w-0 flex-1 rounded-xl border border-[#F1D5E0] bg-white px-4 py-3 text-sm outline-none focus:border-[#A53860]"/><select value={sort} onChange={e=>setSort(e.target.value)} className="rounded-xl border border-[#F1D5E0] bg-white px-4 py-3 text-sm"><option value="best">Best evidence match</option><option value="gaps">Most skills to build</option></select></div>
    {loading ? <div className="rounded-2xl border border-[#F1D5E0] bg-white p-10 text-center text-sm text-gray-500">Matching your preparation against the company directory...</div> : error ? <div role="alert" className="rounded-2xl border border-rose-200 bg-white p-6 text-sm text-rose-700">{error}<button onClick={load} className="ml-2 font-bold underline">Retry</button></div> : recommendations.length ? <div className="space-y-4">{recommendations.map((item,index)=><article key={item.companyId+"-"+item.role} className="rounded-2xl border border-[#F1D5E0] bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-2 text-xs font-bold text-[#A53860]"><FaBuilding/>{item.company} · {item.industry || "Industry not listed"}</div><h2 className="mt-2 text-xl font-extrabold text-[#3A0519]">{item.role}</h2><p className="mt-1 text-xs text-gray-500">{item.difficulty || "Difficulty not specified"} company profile</p></div><div className="rounded-xl bg-[#FFF0F5] px-4 py-2 text-center"><strong className="block text-2xl text-[#670D2F]">{item.score}%</strong><span className="text-[10px] font-bold text-[#A53860]">MATCH</span></div></div>
      <div className="mt-4"><div className="mb-1 flex justify-between text-xs text-gray-500"><span>Recorded skill evidence</span><strong>{item.evidenceCoverage}%</strong></div><div className="h-2 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860]" style={{width:item.evidenceCoverage+"%"}}/></div></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-[#F0FAF4] p-3"><p className="text-xs font-bold text-emerald-800">Evidence found ({item.matchedSkills.length})</p><p className="mt-1 text-xs leading-5 text-emerald-700">{item.matchedSkills.length ? item.matchedSkills.join(", ") : "No matching skills recorded yet."}</p></div><div className="rounded-xl bg-[#FFF7FA] p-3"><p className="text-xs font-bold text-[#670D2F]">Skills to evidence ({item.missingSkills.length})</p><p className="mt-1 text-xs leading-5 text-gray-600">{item.missingSkills.length ? item.missingSkills.slice(0,6).join(", ") : "No directory skill gaps detected."}</p></div></div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><div className="text-xs text-gray-500">{item.application ? "Application: "+item.application.status : "No tracked application"}{item.preparation ? " · Prep: "+item.preparation.completed+"/"+item.preparation.total+" tasks" : ""}<p className="mt-1 text-[#670D2F]">{item.nextAction}</p></div><Link to={"/companies/"+item.companyId+"/prepare"} className="inline-flex items-center gap-2 rounded-xl bg-[#670D2F] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#3A0519]">Prepare for role <FaArrowRight/></Link></div>
    </article>)}</div> : <div className="rounded-2xl border border-[#F1D5E0] bg-white p-8 text-center"><FaBullseye className="mx-auto text-3xl text-[#A53860]"/><h2 className="mt-3 font-bold text-[#3A0519]">No role matches in the directory yet</h2><p className="mt-1 text-sm text-gray-500">Add company roles in the platform directory to generate recommendations.</p><Link to="/companies" className="mt-4 inline-block text-sm font-bold text-[#670D2F]">Explore companies →</Link></div>}
    {data && <p className="mt-6 rounded-xl border border-[#EBC7D6] bg-[#FFF7FA] p-4 text-xs leading-5 text-gray-600"><strong className="text-[#670D2F]">Important:</strong> {data.disclaimer}</p>}
  </DashboardLayout>;
}
export default PlacementRecommendations;
