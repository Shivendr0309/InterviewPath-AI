import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FaArrowLeft, FaBuilding, FaLayerGroup, FaDatabase, FaServer, FaCubes, FaProjectDiagram, FaComments, FaCode, FaCheckCircle, FaBriefcase } from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import { getCompanyById } from "../services/companyService";

const topicIcons = { DSA: <FaLayerGroup />, DBMS: <FaDatabase />, OS: <FaServer />, OOP: <FaCubes />, "System Design": <FaProjectDiagram />, Behavioral: <FaComments /> };

function CompanyDetails() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCompany = async () => {
      setLoading(true); setError("");
      try { const data = await getCompanyById(id); setCompany(data); }
      catch (err) { console.error("Failed to load company:", err); setError("Could not load this company's details."); }
      finally { setLoading(false); }
    };
    fetchCompany();
  }, [id]);

  if (loading) return <DashboardLayout title="Company Details"><div className="animate-pulse space-y-5"><div className="h-48 rounded-3xl bg-[#FCEAF1]" /><div className="h-64 rounded-2xl bg-white border border-[#F1D5E0]" /></div></DashboardLayout>;
  if (error || !company) return <DashboardLayout title="Company Details"><div className="rounded-2xl border border-red-200 bg-white p-10 text-center"><p className="font-semibold text-red-600">{error || "Company not found."}</p><Link to="/companies" className="mt-4 inline-flex items-center gap-2 font-semibold text-[#670D2F]"><FaArrowLeft /> Back to Company Explorer</Link></div></DashboardLayout>;

  const progressSolved = company.progress?.solved ?? 0;
  const progressTotal = company.progress?.total ?? company.codingQuestionsCount ?? 0;
  const progressPct = progressTotal > 0 ? Math.min(100, Math.round((progressSolved / progressTotal) * 100)) : 0;
  const topicEntries = Object.entries(company.topics || {}).filter(([, values]) => Array.isArray(values) && values.length > 0);
  const rounds = company.interviewRounds || [];
  const roles = company.popularRoles || [];

  return (
    <DashboardLayout title={company.name} subtitle="Company profile, interview structure and preparation resources.">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><Link to="/companies" className="inline-flex items-center gap-2 text-sm font-semibold text-[#670D2F] transition hover:text-[#A53860]"><FaArrowLeft /> All companies</Link><Link to={`/companies/${id}/prepare`} className="inline-flex items-center gap-2 rounded-xl bg-[#670D2F] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#A53860]">Build my preparation plan <FaBriefcase /></Link></div>

      <section className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#3A0519] via-[#670D2F] to-[#A53860] p-6 text-white sm:p-8">
        <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full border-[30px] border-white/5" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white p-2">{company.logo ? <img src={company.logo} alt={company.name} className="h-full w-full object-contain" /> : <FaBuilding className="text-3xl text-[#670D2F]" />}</div>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold">{company.industry || "Industry not specified"}</span><span className="rounded-full bg-[#F7B7CE] px-3 py-1 text-xs font-bold text-[#3A0519]">{company.difficulty || "Difficulty not specified"} difficulty</span></div><h1 className="mt-3 text-3xl font-bold sm:text-4xl">{company.name}</h1><p className="mt-3 max-w-3xl text-sm leading-7 text-white/75">{company.overview || company.description || "Company interview preparation overview."}</p></div>
        </div>
        <div className="relative mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <HeroMetric label="Interview rounds" value={rounds.length} />
          <HeroMetric label="Coding questions" value={company.codingQuestionsCount ?? 0} />
          <HeroMetric label="Popular roles" value={roles.length} />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Section title="Interview process" eyebrow="ROUND BY ROUND" icon={<FaLayerGroup />}>
            {rounds.length ? <div className="space-y-4">{rounds.map((round, index) => <div key={index} className="flex gap-4"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#670D2F] text-sm font-bold text-white">{String(index + 1).padStart(2, "0")}</div><div className="min-w-0 flex-1 rounded-xl border border-[#F1D5E0] bg-[#FFF7FA] p-4"><h3 className="font-bold text-[#3A0519]">{round.name || `Round ${index + 1}`}</h3><p className="mt-1 text-sm leading-6 text-gray-600">{round.description || "No description available for this round."}</p></div></div>)}</div> : <EmptyState text="Interview round details are not available yet." />}
          </Section>

          <Section title="Topics covered" eyebrow="WHAT TO PREPARE" icon={<FaCode />}>
            {topicEntries.length ? <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{topicEntries.map(([key, values]) => <div key={key} className="rounded-xl border border-[#F1D5E0] p-4"><div className="mb-3 flex items-center gap-2 font-bold text-[#670D2F]">{topicIcons[key] || <FaCode />}<span>{key}</span></div><div className="flex flex-wrap gap-2">{values.map((value, index) => <span key={index} className="rounded-full bg-[#FFF0F5] px-2.5 py-1 text-xs font-medium text-[#670D2F]">{value}</span>)}</div></div>)}</div> : <EmptyState text="No topic breakdown has been added yet." />}
          </Section>

          {company.behavioralQuestions?.length > 0 && <Section title="Behavioral questions" eyebrow="BEYOND TECHNICAL" icon={<FaComments />}><div className="space-y-3">{company.behavioralQuestions.map((question, index) => <div key={index} className="flex gap-3 text-sm leading-6 text-gray-700"><FaCheckCircle className="mt-1 shrink-0 text-[#A53860]" /><span>{question}</span></div>)}</div></Section>}
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-[#F1D5E0] bg-white p-5 shadow-sm"><SectionHeading title="Popular roles" icon={<FaBriefcase />} /><div className="mt-4 flex flex-wrap gap-2">{roles.length ? roles.map((role, index) => <span key={index} className="rounded-full bg-[#FCEAF1] px-3 py-1.5 text-xs font-semibold text-[#670D2F]">{role}</span>) : <p className="text-sm text-gray-500">No popular roles listed.</p>}</div></section>

          <section className="rounded-2xl border border-[#F1D5E0] bg-white p-5 shadow-sm"><SectionHeading title="Coding practice" icon={<FaCode />} /><p className="mt-4 text-4xl font-bold text-[#670D2F]">{company.codingQuestionsCount ?? 0}</p><p className="mt-1 text-sm text-gray-500">questions tagged for {company.name}</p><Link to={`/coding-practice?company=${encodeURIComponent(company.name)}`} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#670D2F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#A53860]"><FaCode /> Practice questions</Link></section>

          <section className="rounded-2xl border border-[#F1D5E0] bg-white p-5 shadow-sm"><SectionHeading title="Preparation progress" icon={<FaCheckCircle />} /><div className="mt-4 flex items-end justify-between"><span className="text-sm text-gray-500">Questions solved</span><strong className="text-2xl text-[#670D2F]">{progressPct}%</strong></div><div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#FCEAF1]"><div className="h-full rounded-full bg-[#A53860] transition-all" style={{ width: `${progressPct}%` }} /></div><p className="mt-2 text-xs text-gray-500">{progressSolved} of {progressTotal} questions</p></section>
        </aside>
      </div>
    </DashboardLayout>
  );
}

function HeroMetric({ label, value }) { return <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-3"><p className="text-2xl font-bold">{value}</p><p className="mt-0.5 text-xs text-white/70">{label}</p></div>; }
function Section({ title, eyebrow, icon, children }) { return <section className="rounded-2xl border border-[#F1D5E0] bg-white p-5 shadow-sm sm:p-6"><div className="mb-5"><p className="text-[10px] font-bold tracking-[0.16em] text-[#A53860]">{eyebrow}</p><div className="mt-1 flex items-center gap-2 text-lg font-bold text-[#3A0519]"><span className="text-[#A53860]">{icon}</span>{title}</div></div>{children}</section>; }
function SectionHeading({ title, icon }) { return <div className="flex items-center gap-2 text-base font-bold text-[#3A0519]"><span className="text-[#A53860]">{icon}</span>{title}</div>; }
function EmptyState({ text }) { return <p className="rounded-xl bg-[#FFF7FA] px-4 py-6 text-center text-sm text-gray-500">{text}</p>; }

export default CompanyDetails;
