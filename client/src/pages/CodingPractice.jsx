import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  FaArrowRight, FaBolt, FaCheckCircle, FaChevronDown, FaCode,
  FaFilter, FaFire, FaSearch, FaSlidersH, FaTrophy
} from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import { getProblems } from "../services/problemService";

const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];
const STATUSES = ["All", "Solved", "Attempted", "Unsolved"];
const difficultyStyle = {
  Easy: "text-emerald-700 bg-emerald-50 ring-emerald-200",
  Medium: "text-amber-700 bg-amber-50 ring-amber-200",
  Hard: "text-rose-700 bg-rose-50 ring-rose-200",
};

function Stat({ label, value, icon: Icon, tone = "wine" }) {
  const tones = {
    wine: "bg-[#FCEAF0] text-[#670D2F]",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    slate: "bg-slate-100 text-slate-600",
  };
  return (
    <div className="rounded-2xl border border-[#F1D5E0] bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <span className={`grid h-9 w-9 place-items-center rounded-xl ${tones[tone]}`}><Icon /></span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-[#3A0519]">{value}</p>
    </div>
  );
}

function CodingPractice() {
  const [searchParams] = useSearchParams();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [topic, setTopic] = useState("All");
  const [company, setCompany] = useState(searchParams.get("company") || "All");
  const [status, setStatus] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getProblems();
        if (active) setProblems(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.response?.data?.message || "We couldn't load the problem set. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const topics = useMemo(() => ["All", ...new Set(problems.map(p => p.topic).filter(Boolean))], [problems]);
  const companies = useMemo(() => ["All", ...new Set(problems.flatMap(p => p.companyTags || []).filter(Boolean))], [problems]);
  const stats = useMemo(() => ({
    total: problems.length,
    solved: problems.filter(p => p.status === "Solved").length,
    attempted: problems.filter(p => p.status === "Attempted").length,
    easy: problems.filter(p => p.difficulty === "Easy").length,
    medium: problems.filter(p => p.difficulty === "Medium").length,
    hard: problems.filter(p => p.difficulty === "Hard").length,
  }), [problems]);

  const filtered = useMemo(() => problems.filter(p => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [p.title, p.topic, ...(p.companyTags || [])].filter(Boolean).join(" ").toLowerCase().includes(query);
    return matchesSearch
      && (difficulty === "All" || p.difficulty === difficulty)
      && (topic === "All" || p.topic === topic)
      && (company === "All" || (p.companyTags || []).includes(company))
      && (status === "All" || (p.status || "Unsolved") === status);
  }), [problems, search, difficulty, topic, company, status]);

  const progress = stats.total ? Math.round(stats.solved / stats.total * 100) : 0;
  const hasFilters = search || difficulty !== "All" || topic !== "All" || company !== "All" || status !== "All";
  const resetFilters = () => { setSearch(""); setDifficulty("All"); setTopic("All"); setCompany("All"); setStatus("All"); };

  return (
    <DashboardLayout title="Coding Practice" subtitle="Build consistency. Master DSA. Get interview-ready.">
      <div className="space-y-6">
        <section className="relative overflow-hidden rounded-3xl bg-[#3A0519] p-6 sm:p-8 text-white">
          <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border-[36px] border-white/5" />
          <div className="pointer-events-none absolute right-28 -bottom-32 h-64 w-64 rounded-full bg-[#A53860]/30 blur-2xl" />
          <div className="relative grid gap-7 lg:grid-cols-[1fr_280px] lg:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-pink-100"><FaCode /> YOUR DSA WORKSPACE</div>
              <h1 className="max-w-xl text-2xl font-bold tracking-tight sm:text-3xl">Turn practice into <span className="text-[#EF88AD]">placement confidence.</span></h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">Pick a problem, write a solution, test your logic and track the skills you're building.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#problem-library" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#670D2F] hover:bg-pink-50">Explore problems <FaArrowRight /></a>
                <Link to="/coding-practice/history" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">Submission history</Link>
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-5 backdrop-blur-sm">
              <div className="flex items-center justify-between text-sm"><span className="font-semibold text-white/80">Your problem progress</span><FaTrophy className="text-[#EF88AD]" /></div>
              <div className="mt-5 flex items-end justify-between"><span className="text-4xl font-bold">{stats.solved}<span className="ml-1 text-base font-medium text-white/50">/{stats.total}</span></span><span className="text-sm font-semibold text-[#EF88AD]">{progress}%</span></div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[#EF88AD] transition-all" style={{ width: `${progress}%` }} /></div>
              <p className="mt-3 text-xs text-white/55">Solved problems from your available library</p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Problems" value={loading ? "—" : stats.total} icon={FaCode} />
          <Stat label="Solved" value={loading ? "—" : stats.solved} icon={FaCheckCircle} tone="green" />
          <Stat label="Attempted" value={loading ? "—" : stats.attempted} icon={FaBolt} tone="amber" />
          <Stat label="Remaining" value={loading ? "—" : Math.max(0, stats.total - stats.solved - stats.attempted)} icon={FaFire} tone="slate" />
        </section>

        <section id="problem-library" className="scroll-mt-24">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A53860]">Practice library</p><h2 className="mt-1 text-xl font-bold text-[#3A0519]">Find your next challenge</h2><p className="mt-1 text-sm text-slate-500">Filter by topic, difficulty, company or your progress.</p></div>
            <div className="flex items-center gap-2 text-xs text-slate-500"><span className="h-2 w-2 rounded-full bg-emerald-500" /> {stats.easy} Easy <span className="ml-2 h-2 w-2 rounded-full bg-amber-500" /> {stats.medium} Medium <span className="ml-2 h-2 w-2 rounded-full bg-rose-500" /> {stats.hard} Hard</div>
          </div>

          <div className="rounded-2xl border border-[#F1D5E0] bg-white p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative min-w-0 flex-1">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search problems, topics or companies..." className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#A53860] focus:bg-white focus:ring-2 focus:ring-[#A53860]/10" />
              </div>
              <button onClick={() => setShowFilters(v => !v)} className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${showFilters ? "border-[#A53860] bg-[#FFF7FA] text-[#670D2F]" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}><FaSlidersH /> Filters <FaChevronDown className={`text-xs transition ${showFilters ? "rotate-180" : ""}`} /></button>
              {hasFilters && <button onClick={resetFilters} className="rounded-xl px-3 py-2 text-sm font-semibold text-[#A53860] hover:bg-[#FFF7FA]">Clear all</button>}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {DIFFICULTIES.map(item => <button key={item} onClick={() => setDifficulty(item)} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${difficulty === item ? "bg-[#670D2F] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{item}</button>)}
            </div>
            {showFilters && <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
              <label className="text-xs font-semibold text-slate-500">TOPIC<select value={topic} onChange={e => setTopic(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-700 outline-none focus:border-[#A53860]">{topics.map(v => <option key={v}>{v}</option>)}</select></label>
              <label className="text-xs font-semibold text-slate-500">COMPANY<select value={company} onChange={e => setCompany(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-700 outline-none focus:border-[#A53860]">{companies.map(v => <option key={v}>{v}</option>)}</select></label>
              <label className="text-xs font-semibold text-slate-500">MY STATUS<select value={status} onChange={e => setStatus(e.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-700 outline-none focus:border-[#A53860]">{STATUSES.map(v => <option key={v}>{v}</option>)}</select></label>
            </div>}
          </div>

          <div className="mt-4 flex items-center justify-between"><p className="text-sm font-semibold text-slate-700">{loading ? "Loading problem library..." : `Showing ${filtered.length} of ${problems.length} problems`}</p>{hasFilters && <span className="inline-flex items-center gap-1 text-xs text-slate-500"><FaFilter /> Filters active</span>}</div>

          {loading && <div className="mt-3 space-y-3">{Array.from({ length: 5 }, (_, i) => <div key={i} className="h-20 animate-pulse rounded-2xl border border-slate-100 bg-white" />)}</div>}
          {!loading && error && <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">{error}</div>}
          {!loading && !error && filtered.length === 0 && <div className="mt-3 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#FFF0F5] text-[#A53860]"><FaSearch /></div><h3 className="mt-4 font-bold text-[#3A0519]">No matching problems</h3><p className="mt-1 text-sm text-slate-500">Try a different search or clear your filters.</p><button onClick={resetFilters} className="mt-4 text-sm font-bold text-[#A53860]">Reset filters</button></div>}

          {!loading && !error && filtered.length > 0 && <div className="mt-3 overflow-hidden rounded-2xl border border-[#F1D5E0] bg-white">
            <div className="hidden grid-cols-[minmax(0,1fr)_110px_150px_110px] gap-4 border-b border-slate-100 bg-slate-50/80 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 md:grid"><span>Problem</span><span>Difficulty</span><span>Topic / Company</span><span className="text-right">Progress</span></div>
            {filtered.map((problem, index) => {
              const solved = problem.status === "Solved";
              const attempted = problem.status === "Attempted";
              return <Link key={problem._id} to={`/coding-practice/${problem._id}`} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-slate-100 px-4 py-4 transition last:border-0 hover:bg-[#FFF9FB] sm:px-5 md:grid-cols-[minmax(0,1fr)_110px_150px_110px] md:gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-xs font-bold text-slate-500 group-hover:bg-[#FCEAF0] group-hover:text-[#670D2F]">{String(index + 1).padStart(2, "0")}</span>
                  <div className="min-w-0"><p className="truncate text-sm font-bold text-[#3A0519] group-hover:text-[#A53860]">{problem.title}</p><p className="mt-1 truncate text-xs text-slate-500 md:hidden">{problem.topic || "General"} · {problem.companyTags?.slice(0, 2).join(", ")}</p><p className="mt-1 hidden truncate text-xs text-slate-500 md:block">{problem.description?.slice(0, 92) || "Open problem to view description and constraints."}</p></div>
                </div>
                <span className={`w-fit rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${difficultyStyle[problem.difficulty] || "bg-slate-100 text-slate-600 ring-slate-200"}`}>{problem.difficulty || "—"}</span>
                <div className="hidden min-w-0 md:block"><p className="truncate text-xs font-medium text-slate-700">{problem.topic || "General"}</p><p className="mt-1 truncate text-[11px] text-slate-400">{problem.companyTags?.slice(0, 2).join(" · ") || "—"}</p></div>
                <div className="flex items-center justify-end gap-2 text-xs font-semibold">{solved ? <><FaCheckCircle className="text-emerald-600" /><span className="hidden text-emerald-700 sm:inline">Solved</span></> : attempted ? <><span className="h-2 w-2 rounded-full bg-amber-500" /><span className="hidden text-amber-700 sm:inline">Attempted</span></> : <span className="text-slate-400">Solve <FaArrowRight className="ml-1 inline transition group-hover:translate-x-1" /></span>}</div>
              </Link>;
            })}
          </div>}
        </section>
      </div>
    </DashboardLayout>
  );
}

export default CodingPractice;
