import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowRight, FaCheckCircle, FaExclamationCircle, FaGraduationCap, FaRedo, FaSearch } from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import api from "../api/axios";

const roleFallback = ["Full Stack Developer", "Frontend Developer", "Backend Developer", "Software Engineer", "Data Analyst"].map((name) => ({ name }));
const statusMeta = {
  evidenced: { label: "Evidence found", color: "bg-emerald-50 text-emerald-700", icon: FaCheckCircle },
  resume_gap: { label: "Resume gap", color: "bg-rose-50 text-rose-700", icon: FaExclamationCircle },
  not_evidenced: { label: "Not evidenced", color: "bg-amber-50 text-amber-700", icon: FaSearch },
};

function SkillGapAnalyzer() {
  const navigate = useNavigate();
  const [roles, setRoles] = useState(roleFallback);
  const [targetRole, setTargetRole] = useState("Full Stack Developer");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (role = targetRole) => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/skill-gap", { params: { targetRole: role } });
      setReport(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not generate your skill gap report.");
    } finally {
      setLoading(false);
    }
  }, [targetRole]);

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/skill-gap/roles"), api.get("/skill-gap", { params: { targetRole } })])
      .then(([roleResponse, reportResponse]) => {
        if (!active) return;
        setRoles(roleResponse.data.roles || roleFallback);
        setReport(reportResponse.data.data);
      })
      .catch((err) => { if (active) setError(err.response?.data?.message || "Could not load skill gap analysis."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const changeRole = (role) => {
    setTargetRole(role);
    load(role);
  };

  return <DashboardLayout title="Skill Gap Analyzer" subtitle="Compare your recorded skills with a target role and get a prioritized learning path.">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <Link to="/placement-readiness" className="text-sm font-semibold text-[#670D2F] hover:underline">← Placement readiness</Link>
      <button onClick={() => load()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-[#EBC7D6] px-4 py-2.5 text-sm font-semibold text-[#670D2F] disabled:opacity-50"><FaRedo/> Refresh analysis</button>
    </div>

    <section className="mb-6 rounded-3xl bg-[#3A0519] p-6 text-white sm:p-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px] lg:items-end">
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#EF88AD]">Role-based skill intelligence</p><h2 className="mt-2 text-2xl font-black sm:text-3xl">Know what your target role expects.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">We use resume matches and accepted coding submissions as positive evidence. Interview weaknesses and preparation tasks help identify what to work on next.</p></div>
        <label className="block"><span className="mb-2 block text-xs font-bold text-white/80">Target job role</span><select value={targetRole} onChange={(event) => changeRole(event.target.value)} className="w-full rounded-xl border border-white/20 bg-white px-3 py-3 text-sm font-semibold text-[#3A0519] outline-none focus:ring-2 focus:ring-[#EF88AD]">{roles.map((role) => <option key={role.name} value={role.name}>{role.name}</option>)}</select></label>
      </div>
    </section>

    {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}<button onClick={() => load()} className="ml-3 font-bold underline">Retry</button></div>}
    {loading ? <div className="grid gap-4 md:grid-cols-3"><div className="h-36 animate-pulse rounded-2xl bg-white"/><div className="h-36 animate-pulse rounded-2xl bg-white"/><div className="h-36 animate-pulse rounded-2xl bg-white"/></div> : report && <>
      <section className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5"><p className="text-xs font-semibold text-gray-500">Evidence coverage</p><div className="mt-2 flex items-end gap-2"><strong className="text-4xl font-black text-[#670D2F]">{report.score}%</strong><span className="pb-1 text-xs text-gray-400">{report.evidencedCount}/{report.totalSkills} skills</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860]" style={{width: report.score + "%"}}/></div></div>
        <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5"><p className="text-xs font-semibold text-gray-500">Skills evidenced</p><strong className="mt-2 block text-4xl font-black text-emerald-700">{report.evidencedCount}</strong><p className="mt-1 text-xs text-gray-500">Supported by positive evidence</p></div>
        <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5"><p className="text-xs font-semibold text-gray-500">Learning actions</p><strong className="mt-2 block text-4xl font-black text-[#670D2F]">{report.learningPath.length}</strong><p className="mt-1 text-xs text-gray-500">Skills to strengthen or evidence</p></div>
      </section>

      <section className="mb-6 rounded-2xl border border-[#F1D5E0] bg-white p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold text-[#3A0519]">Role skill breakdown</h2><p className="mt-1 text-xs text-gray-500">A skill is marked evidenced only when supported by positive resume or accepted-coding evidence.</p></div><span className="rounded-full bg-[#FFF0F5] px-3 py-1 text-xs font-bold text-[#670D2F]">{report.category}</span></div>
        <div className="grid gap-3 md:grid-cols-2">
          {report.skills.map((skill) => { const meta = statusMeta[skill.status]; const Icon = meta.icon; return <article key={skill.name} className="rounded-xl border border-[#F7E8EE] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-extrabold text-[#3A0519]">{skill.name}</h3><span className={"inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold " + meta.color}><Icon/>{meta.label}</span></div><p className="mt-2 text-xs leading-5 text-gray-500">{skill.whyItMatters}</p></article>; })}
        </div>
      </section>

      <section className="mb-6 rounded-2xl border border-[#F1D5E0] bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#A53860]"><FaGraduationCap/></span><div><h2 className="text-lg font-extrabold text-[#3A0519]">Your prioritized learning path</h2><p className="mt-1 text-xs text-gray-500">Start with resume gaps, then build evidence for unrecorded skills.</p></div></div>
        {report.learningPath.length ? <div className="space-y-3">{report.learningPath.map((item) => <article key={item.skill} className="flex gap-3 rounded-xl bg-[#FFF7FA] p-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#670D2F] text-xs font-black text-white">{item.order}</span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-extrabold text-[#3A0519]">{item.skill}</h3><span className={"rounded-full px-2.5 py-1 text-[10px] font-bold " + (item.priority === "High" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700")}>{item.priority} priority</span></div><p className="mt-1 text-xs text-gray-500">{item.reason}</p><p className="mt-2 text-xs leading-5 text-[#670D2F]"><strong>Suggested action:</strong> {item.action}</p></div></article>)}</div> : <p className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">All skills in this role profile have evidence in your saved records. Keep practising and updating your profile.</p>}
      </section>

      <div className="rounded-xl border border-[#EBC7D6] bg-[#FFF7FA] p-4 text-xs leading-5 text-gray-600"><strong className="text-[#670D2F]">How to interpret this report:</strong> {report.disclaimer}<p className="mt-2">Evidence sources: resume {report.evidenceSources.resume ? "available" : "not available"} · coding topics {report.evidenceSources.codingTopics} · interview weak areas {report.evidenceSources.interviewWeakAreas} · company prep tasks {report.evidenceSources.companyTasks}.</p></div>
    </>}
    <div className="mt-6 flex flex-wrap gap-3"><Link to="/study-planner" className="inline-flex items-center gap-2 rounded-xl bg-[#670D2F] px-4 py-3 text-sm font-bold text-white hover:bg-[#3A0519]">Build study plan <FaArrowRight/></Link><Link to="/resume-analyzer" className="inline-flex items-center gap-2 rounded-xl border border-[#EBC7D6] px-4 py-3 text-sm font-bold text-[#670D2F]">Improve resume</Link></div>
  </DashboardLayout>;
}

export default SkillGapAnalyzer;
