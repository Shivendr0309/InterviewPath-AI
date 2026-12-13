import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaArrowLeft, FaCheckCircle, FaRegCircle, FaSpinner, FaCalendarAlt, FaBriefcase, FaBookOpen } from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import api from "../api/axios";

const categories = ["All", "DSA", "DBMS", "OS", "OOP", "System Design", "Behavioral", "Resume", "Interview Process"];
const statusLabel = { pending: "To do", in_progress: "In progress", completed: "Completed" };

export default function CompanyPreparation() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [role, setRole] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [applicationId, setApplicationId] = useState("");
  const [plan, setPlan] = useState(null);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = async () => {
    setLoading(true); setError("");
    try {
      const response = await api.get(`/company-preparation/${id}`);
      const result = response.data.data;
      setData(result);
      if (!role && result.company.roles?.length) setRole(result.company.roles[0]);
      if (!plan && result.plans?.length) setPlan(result.plans[0]);
    } catch (err) { setError(err.response?.data?.message || "Unable to load company preparation."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [id]);

  const createPlan = async (event) => {
    event.preventDefault();
    if (!role.trim()) { setError("Choose or enter a target role."); return; }
    setCreating(true); setError(""); setNotice("");
    try {
      const response = await api.post("/company-preparation", { companyId: id, role: role.trim(), targetDate: targetDate || null, applicationId: applicationId || null });
      setPlan({ ...response.data.data, tasks: response.data.data.tasks || [] });
      setNotice("Your personalized preparation plan is ready.");
      await load();
    } catch (err) { setError(err.response?.data?.message || "Unable to create your plan."); }
    finally { setCreating(false); }
  };

  const updateTask = async (task, status) => {
    if (!plan) return;
    setError(""); setNotice("");
    try {
      await api.patch(`/company-preparation/${plan._id || plan.id}/tasks/${task._id || task.id}`, { status });
      setPlan(current => ({ ...current, tasks: current.tasks.map(item => (item._id || item.id) === (task._id || task.id) ? { ...item, status, completedAt: status === "completed" ? new Date().toISOString() : null } : item) }));
    } catch (err) { setError(err.response?.data?.message || "Could not update this task."); }
  };

  const filteredTasks = useMemo(() => (plan?.tasks || []).filter(task => category === "All" || task.category === category), [plan, category]);
  const total = plan?.tasks?.length || 0;
  const completed = plan?.tasks?.filter(task => task.status === "completed").length || 0;
  const percent = total ? Math.round(completed / total * 100) : 0;

  if (loading) return <DashboardLayout title="Company Preparation"><div className="h-64 animate-pulse rounded-2xl bg-white"/></DashboardLayout>;
  if (!data) return <DashboardLayout title="Company Preparation"><div role="alert" className="rounded-2xl border border-rose-200 bg-white p-6 text-rose-700">{error || "Company not found."}</div></DashboardLayout>;

  return <DashboardLayout title={`${data.company.name} Preparation`} subtitle="A role-specific checklist built from company topics, your latest resume analysis and approved interview experiences.">
    <Link to={`/companies/${id}`} className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-[#670D2F]"><FaArrowLeft/> Company profile</Link>
    {error && <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}
    {notice && <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</div>}
    <section className="mb-6 rounded-2xl bg-gradient-to-br from-[#3A0519] to-[#A53860] p-6 text-white">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-widest text-white/70">Your preparation workspace</p><h2 className="mt-2 text-2xl font-extrabold">{data.company.name}</h2><p className="mt-1 text-sm text-white/75">Turn company research into measurable preparation.</p></div><div className="rounded-xl bg-white/10 p-4 text-center"><strong className="text-3xl">{percent}%</strong><p className="text-xs text-white/70">completed</p></div></div>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-[#F7B7CE] transition-all" style={{width:`${percent}%`}}/></div>
      <p className="mt-2 text-xs text-white/70">{completed} of {total} preparation tasks completed</p>
    </section>

    <form onSubmit={createPlan} className="mb-6 grid gap-4 rounded-2xl border border-[#F1D5E0] bg-white p-5 md:grid-cols-4">
      <label className="md:col-span-2"><span className="mb-1.5 block text-xs font-bold text-gray-600">Target role</span><input list="company-roles" value={role} onChange={e=>setRole(e.target.value)} placeholder="e.g. Software Engineer" required className="w-full rounded-xl border border-[#EBC7D6] px-3 py-3 text-sm outline-none focus:border-[#A53860]"/><datalist id="company-roles">{data.company.roles.map(item=><option key={item} value={item}/>)}</datalist></label>
      <label><span className="mb-1.5 block text-xs font-bold text-gray-600">Target date</span><input type="date" value={targetDate} onChange={e=>setTargetDate(e.target.value)} min={new Date().toISOString().slice(0,10)} className="w-full rounded-xl border border-[#EBC7D6] px-3 py-3 text-sm"/></label>
      <label><span className="mb-1.5 block text-xs font-bold text-gray-600">Link application</span><select value={applicationId} onChange={e=>setApplicationId(e.target.value)} className="w-full rounded-xl border border-[#EBC7D6] bg-white px-3 py-3 text-sm"><option value="">No application selected</option>{data.applications.map(app=><option key={app.id} value={app.id}>{app.role} · {app.status}</option>)}</select></label>
      <div className="md:col-span-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-gray-500">Regenerating an existing company/role plan keeps your completed checklist items.</p><button disabled={creating} className="inline-flex items-center gap-2 rounded-xl bg-[#670D2F] px-5 py-3 text-sm font-bold text-white disabled:opacity-60">{creating ? <FaSpinner className="animate-spin"/> : <FaBookOpen/>}{creating ? "Preparing..." : plan ? "Open / update plan" : "Generate my preparation plan"}</button></div>
    </form>

    {plan ? <section className="rounded-2xl border border-[#F1D5E0] bg-white p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-lg font-extrabold text-[#3A0519]">Preparation checklist</h3><p className="text-xs text-gray-500">Role: {plan.role} {plan.targetDate ? `· Target: ${new Date(plan.targetDate).toLocaleDateString()}` : ""}</p></div><Link to="/applications" className="inline-flex items-center gap-2 text-sm font-bold text-[#670D2F]"><FaBriefcase/> Application tracker</Link></div>
      <div className="mb-5 flex flex-wrap gap-2">{categories.map(item=><button type="button" key={item} onClick={()=>setCategory(item)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${category===item ? "bg-[#670D2F] text-white" : "border border-[#EBC7D6] text-[#670D2F]"}`}>{item}</button>)}</div>
      <div className="space-y-3">{filteredTasks.map(task=><article key={task._id || task.id} className={`rounded-xl border p-4 ${task.status==="completed" ? "border-emerald-100 bg-emerald-50/40" : "border-[#F7E8EE]"}`}><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-[#FFF0F5] px-2.5 py-1 text-[10px] font-bold text-[#670D2F]">{task.category}</span><span className="text-[10px] font-semibold text-gray-400">{task.priority} priority</span><span className="text-[10px] text-gray-400">· {task.source.replaceAll("_"," ")}</span></div><h4 className={`mt-2 font-bold ${task.status==="completed" ? "text-gray-500 line-through" : "text-[#3A0519]"}`}>{task.title}</h4><p className="mt-1 text-sm leading-6 text-gray-600">{task.description}</p></div><div className="flex shrink-0 items-center gap-2">{task.status!=="completed" && <select aria-label={`Status for ${task.title}`} value={task.status} onChange={e=>updateTask(task,e.target.value)} className="rounded-lg border border-[#EBC7D6] bg-white px-2 py-2 text-xs"><option value="pending">To do</option><option value="in_progress">In progress</option></select>}<button type="button" onClick={()=>updateTask(task,task.status==="completed"?"pending":"completed")} aria-label={task.status==="completed"?"Mark pending":"Mark completed"} className="rounded-lg p-2 text-lg text-[#670D2F]">{task.status==="completed"?<FaCheckCircle className="text-emerald-600"/>:<FaRegCircle/>}</button></div></div></article>)}</div>
      {!filteredTasks.length && <p className="py-8 text-center text-sm text-gray-500">No tasks in this category.</p>}
    </section> : <section className="rounded-2xl border border-dashed border-[#DDA8BC] bg-white p-10 text-center"><FaCalendarAlt className="mx-auto text-3xl text-[#A53860]"/><h3 className="mt-3 font-bold text-[#3A0519]">Your company plan starts here</h3><p className="mx-auto mt-1 max-w-lg text-sm text-gray-500">Generate a plan to combine company interview topics, role skills, your resume gaps and community interview insights into one checklist.</p></section>}

    {data.resumeGaps.length>0 && <p className="mt-5 text-xs text-gray-500">Personalization uses {data.resumeGaps.length} gap(s) from your latest resume analysis. Add verified evidence before claiming any missing skill.</p>}
    {data.experiences.length>0 && <section className="mt-6 rounded-2xl border border-[#F1D5E0] bg-white p-5"><h3 className="font-bold text-[#3A0519]">Approved interview experiences used</h3><div className="mt-3 space-y-2">{data.experiences.map(item=><div key={item.id} className="rounded-xl bg-[#FFF7FA] p-3"><p className="text-sm font-semibold text-[#670D2F]">{item.title} {item.role ? `· ${item.role}` : ""}</p><p className="mt-1 line-clamp-3 text-xs leading-5 text-gray-600">{item.experience}</p></div>)}</div></section>}
  </DashboardLayout>;
}
