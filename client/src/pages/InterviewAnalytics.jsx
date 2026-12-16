import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaArrowRight, FaChartLine, FaCheckCircle, FaBullseye,
  FaExclamationCircle, FaMicrophone, FaTrophy, FaRedoAlt
} from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import api from "../api/axios";

const scoreLabel = (value) => value == null ? "—" : `${Number(value).toFixed(1)}/10`;
const dateLabel = (value) => new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short" });

function MetricCard({ label, value, hint, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#A53860]"><Icon /></span>
      </div>
      <strong className="mt-3 block text-3xl font-black text-[#670D2F]">{value}</strong>
      <p className="mt-1 text-xs text-gray-400">{hint}</p>
    </div>
  );
}

function ScoreBars({ items }) {
  return (
    <div className="space-y-5">
      {items.map(({ label, value }) => (
        <div key={label}>
          <div className="mb-2 flex items-center justify-between gap-3 text-sm">
            <span className="font-semibold text-[#3A0519]">{label}</span>
            <strong className="text-[#670D2F]">{scoreLabel(value)}</strong>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[#FCE5ED]">
            <div className="h-full rounded-full bg-[#A53860] transition-all" style={{ width: `${Math.max(0, Math.min(100, Number(value || 0) * 10))}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function TermList({ title, items, icon: Icon, emptyText }) {
  return (
    <section className="rounded-2xl border border-[#F1D5E0] bg-white p-5">
      <div className="mb-4 flex items-center gap-2"><Icon className="text-[#A53860]" /><h2 className="font-extrabold text-[#3A0519]">{title}</h2></div>
      {items?.length ? <ul className="space-y-3">{items.map((item, index) => {
        const label = typeof item === "string" ? item : item.label;
        const count = typeof item === "string" ? null : item.count;
        return <li key={label + index} className="flex items-start justify-between gap-3 text-sm text-gray-700">
          <span className="flex items-start gap-2"><span className="mt-1 text-[#A53860]">•</span>{label}</span>
          {count > 1 && <span className="shrink-0 rounded-full bg-[#FFF0F5] px-2.5 py-1 text-xs font-bold text-[#670D2F]">{count}×</span>}
        </li>;
      })}</ul> : <p className="text-sm text-gray-400">{emptyText}</p>}
    </section>
  );
}

function InterviewAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    api.get("/interview/analytics")
      .then((response) => { if (active) setData(response.data?.data || null); })
      .catch((err) => { if (active) setError(err.response?.data?.message || "Unable to load interview analytics."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [retryKey]);

  const summary = data?.summary;
  const trend = data?.scoreTrend || [];
  const maxScore = Math.max(10, ...trend.map((item) => Number(item.score) || 0));

  return (
    <DashboardLayout title="Interview Performance" subtitle="Track your mock interview scores, identify recurring gaps and measure improvement.">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link to="/interview-history" className="text-sm font-bold text-[#670D2F] hover:underline">← View interview history</Link>
        <Link to="/mock-interview" className="inline-flex items-center gap-2 rounded-xl bg-[#670D2F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3A0519]">Start mock interview <FaArrowRight /></Link>
      </div>

      {loading ? <div aria-live="polite" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0,1,2,3].map((item) => <div key={item} className="animate-pulse rounded-2xl border border-[#F1D5E0] bg-white p-5"><div className="h-3 w-2/3 rounded bg-[#FCE5ED]" /><div className="mt-5 h-8 w-1/2 rounded bg-[#FFF0F5]" /><div className="mt-3 h-2 w-full rounded bg-[#FFF7FA]" /></div>)}</div>
      : error ? <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"><span>{error}</span><button type="button" onClick={() => { setError(""); setLoading(true); setRetryKey((value) => value + 1); }} className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 font-semibold hover:bg-red-100"><FaRedoAlt /> Try again</button></div>
      : !summary || summary.totalInterviews === 0 ? (
        <div className="rounded-2xl border border-[#F1D5E0] bg-white px-6 py-14 text-center">
          <FaMicrophone className="mx-auto text-3xl text-[#A53860]" />
          <h2 className="mt-4 text-xl font-bold text-[#3A0519]">Your analytics start with your first interview</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-gray-500">Complete a mock interview to see your scores, skill breakdown, recurring strengths and areas to improve.</p>
          <Link to="/mock-interview" className="mt-5 inline-flex rounded-xl bg-[#670D2F] px-5 py-3 text-sm font-semibold text-white">Start your first interview</Link>
        </div>
      ) : <>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Completed interviews" value={summary.totalInterviews} hint="Saved interview sessions" icon={FaMicrophone} />
          <MetricCard label="Average score" value={scoreLabel(summary.averageScore)} hint="Across completed interviews" icon={FaChartLine} />
          <MetricCard label="Latest score" value={scoreLabel(summary.latestScore)} hint="Most recent scored interview" icon={FaTrophy} />
          <MetricCard label="Readiness signal" value={summary.readiness} hint="Based on your average score" icon={FaBullseye} />
        </section>

        <section className="mt-5 grid gap-5 lg:grid-cols-5">
          <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5 lg:col-span-3">
            <div className="mb-5"><h2 className="text-lg font-extrabold text-[#3A0519]">Score progression</h2><p className="mt-1 text-xs text-gray-500">Your saved interview scores in chronological order.</p></div>
            {trend.length ? <div className="flex min-h-56 items-end gap-2 overflow-x-auto border-b border-[#F1D5E0] pb-2">
              {trend.map((point, index) => <div key={point.date + index} className="flex min-w-10 flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[10px] font-bold text-[#670D2F]">{Number(point.score).toFixed(1)}</span>
                <div title={`${point.role || "Interview"} · ${dateLabel(point.date)} · ${point.score}/10`} className="w-full max-w-12 rounded-t-md bg-[#A53860]" style={{ height: `${Math.max(5, (Number(point.score) / maxScore) * 145)}px` }} />
                <span className="text-[10px] text-gray-400">{dateLabel(point.date)}</span>
              </div>)}
            </div> : <p className="text-sm text-gray-500">No scored interviews available yet.</p>}
          </div>
          <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5 lg:col-span-2">
            <h2 className="mb-1 text-lg font-extrabold text-[#3A0519]">Skill breakdown</h2>
            <p className="mb-6 text-xs text-gray-500">Average scores across these dimensions.</p>
            <ScoreBars items={[
              { label: "Technical", value: data.skillAverages?.technical },
              { label: "Problem solving", value: data.skillAverages?.problemSolving },
              { label: "Communication", value: data.skillAverages?.communication },
            ]} />
          </div>
        </section>

        <section className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5">
            <h2 className="mb-1 text-lg font-extrabold text-[#3A0519]">Difficulty-wise performance</h2>
            <p className="mb-5 text-xs text-gray-500">Average score grouped by interview difficulty.</p>
            {data.difficultyPerformance?.length ? <div className="space-y-4">{data.difficultyPerformance.map((item) => <div key={item.difficulty}>
              <div className="mb-1 flex justify-between gap-3 text-sm"><strong className="text-[#3A0519]">{item.difficulty}</strong><span className="text-gray-500">{scoreLabel(item.averageScore)} · {item.sessions} attempt{item.sessions === 1 ? "" : "s"}</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860]" style={{ width: `${Math.max(0, Math.min(100, item.averageScore * 10))}%` }} /></div>
            </div>)}</div> : <p className="text-sm text-gray-400">Difficulty data will appear after scored interviews.</p>}
          </div>
          <TermList title="Recurring strengths" items={data.strengths} icon={FaCheckCircle} emptyText="Strengths will appear as feedback is saved." />
          <TermList title="Focus areas" items={data.weakAreas} icon={FaExclamationCircle} emptyText="No recurring weak areas recorded yet." />
          <TermList title="Recommended next steps" items={data.recommendations} icon={FaBullseye} emptyText="Recommendations will appear after interview feedback is saved." />
        </section>
        <p className="mt-6 text-xs text-gray-400">Analytics are calculated from your saved interview sessions. Complete more interviews to build a more reliable trend.</p>
      </>}
    </DashboardLayout>
  );
}

export default InterviewAnalytics;
