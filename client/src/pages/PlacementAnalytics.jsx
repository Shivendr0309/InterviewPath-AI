import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaChartLine, FaCode, FaFire, FaMicrophone, FaTasks } from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import api from "../api/axios";

const Stat = ({ label, value, hint, icon: Icon }) => (
  <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5">
    <div className="flex items-center justify-between"><p className="text-xs font-semibold text-gray-500">{label}</p><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#A53860]"><Icon /></span></div>
    <strong className="mt-3 block text-3xl font-black text-[#670D2F]">{value}</strong>
    <p className="mt-1 text-xs text-gray-400">{hint}</p>
  </div>
);

function PlacementAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/placement-intelligence/analytics")
      .then((response) => { if (active) setData(response.data.data); })
      .catch((err) => { if (active) setError(err.response?.data?.message || "Unable to load your analytics."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const summary = data?.summary;
  const maxActivity = Math.max(1, ...(data?.dailyActivity || []).map((day) => day.submissions + day.interviews));

  return (
    <DashboardLayout title="Placement Performance Analytics" subtitle="Understand your preparation habits, coding performance and readiness trends over the last 30 days.">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/placement-readiness" className="inline-flex items-center gap-2 text-sm font-bold text-[#670D2F] hover:underline"><FaArrowLeft /> Placement readiness</Link>
        <span className="rounded-full bg-[#FFF0F5] px-3 py-1.5 text-xs font-bold text-[#A53860]">Last 30 days</span>
      </div>
      {loading ? <div className="rounded-2xl border border-[#F1D5E0] bg-white p-10 text-center text-sm text-gray-500">Calculating your performance...</div>
      : error ? <div role="alert" className="rounded-2xl border border-rose-200 bg-white p-6 text-sm text-rose-700">{error}</div>
      : <>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Coding submissions" value={summary.submissions} hint={summary.acceptedSubmissions + " accepted"} icon={FaCode}/>
          <Stat label="Acceptance rate" value={summary.acceptanceRate + "%"} hint="Accepted submissions / total" icon={FaChartLine}/>
          <Stat label="Mock interviews" value={summary.interviews} hint={"Average score: " + summary.averageInterviewScore + "/10"} icon={FaMicrophone}/>
          <Stat label="Active learning streak" value={summary.currentStreak + " days"} hint={summary.activeDays + " active days this month"} icon={FaFire}/>
        </section>

        <section className="mt-5 grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5 lg:col-span-2">
            <div className="mb-4"><h2 className="text-lg font-extrabold text-[#3A0519]">Daily learning activity</h2><p className="mt-1 text-xs text-gray-500">Coding submissions and mock interviews per day. Hover a bar for its date and counts.</p></div>
            <div className="flex h-48 items-end gap-1 border-b border-[#F1D5E0] pb-2 sm:gap-1.5">
              {data.dailyActivity.map((day) => {
                const total = day.submissions + day.interviews;
                return <div key={day.date} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end">
                  <div title={day.date + ": " + day.submissions + " submissions, " + day.interviews + " interviews"} className="flex w-full flex-col justify-end overflow-hidden rounded-t-sm" style={{height: total ? Math.max(5, total / maxActivity * 88) + "%" : "2px"}}>
                    {day.interviews > 0 && <div className="bg-[#EF88AD]" style={{height: (day.interviews / total * 100) + "%"}}/>}
                    {day.submissions > 0 && <div className="bg-[#670D2F]" style={{height: (day.submissions / total * 100) + "%"}}/>}
                  </div>
                  {(data.dailyActivity.indexOf(day) % 5 === 0 || data.dailyActivity.indexOf(day) === 29) && <span className="mt-2 text-center text-[9px] text-gray-400">{new Date(day.date + "T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short"})}</span>}
                </div>;
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-gray-500"><span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-[#670D2F]"/> Coding submissions</span><span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-[#EF88AD]"/> Mock interviews</span></div>
          </div>
          <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5">
            <div className="flex items-center gap-2"><FaTasks className="text-[#A53860]"/><h2 className="text-lg font-extrabold text-[#3A0519]">Study plan progress</h2></div>
            <strong className="mt-5 block text-4xl font-black text-[#670D2F]">{summary.studyCompletionRate}%</strong>
            <p className="mt-1 text-xs text-gray-500">{summary.completedTasks} of {summary.totalTasks} saved tasks completed</p>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860]" style={{width: summary.studyCompletionRate + "%"}}/></div>
            <Link to="/study-planner" className="mt-5 inline-block text-sm font-bold text-[#670D2F] hover:underline">Open study planner →</Link>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-[#F1D5E0] bg-white p-5">
          <div className="mb-4"><h2 className="text-lg font-extrabold text-[#3A0519]">Week-by-week activity</h2><p className="mt-1 text-xs text-gray-500">Compare coding attempts, interviews and active days across four weeks.</p></div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{data.weekly.map((week) => <div key={week.label} className="rounded-xl bg-[#FFF7FA] p-4"><p className="text-xs font-bold text-[#A53860]">{week.label}</p><strong className="mt-2 block text-2xl text-[#670D2F]">{week.submissions + week.interviews}</strong><p className="text-[11px] text-gray-500">learning activities</p><div className="mt-3 flex justify-between text-xs text-gray-600"><span>{week.submissions} coding</span><span>{week.interviews} interviews</span></div><p className="mt-2 text-[11px] text-gray-500">{week.activeDays}/7 active days</p></div>)}</div>
        </section>

        <section className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5">
            <h2 className="text-lg font-extrabold text-[#3A0519]">Topic-wise coding performance</h2><p className="mt-1 text-xs text-gray-500">Based on submissions made during this 30-day period.</p>
            {data.topicPerformance.length ? <div className="mt-5 space-y-4">{data.topicPerformance.slice(0,8).map((topic) => <div key={topic.topic}><div className="mb-1 flex items-center justify-between gap-2 text-xs"><strong className="text-[#3A0519]">{topic.topic}</strong><span className="text-gray-500">{topic.accepted}/{topic.attempts} · {topic.acceptanceRate}%</span></div><div className="h-2 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860]" style={{width: topic.acceptanceRate + "%"}}/></div></div>)}</div> : <p className="mt-5 text-sm text-gray-500">No coding submissions recorded in this period.</p>}
            <Link to="/coding-practice" className="mt-5 inline-block text-sm font-bold text-[#670D2F] hover:underline">Practice coding →</Link>
          </div>
          <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5">
            <div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold text-[#3A0519]">Readiness score trend</h2><p className="mt-1 text-xs text-gray-500">Daily snapshots saved when you open Placement Readiness.</p></div><FaChartLine className="text-xl text-[#A53860]"/></div>
            {data.readinessTrend.length ? <div className="mt-6 flex h-40 items-end gap-1 overflow-x-auto border-b border-[#F1D5E0] pb-2">{data.readinessTrend.map((point) => <div key={point.date} className="flex min-w-7 flex-1 flex-col items-center justify-end gap-1"><span className="text-[9px] font-bold text-[#670D2F]">{point.score}</span><div title={point.date + ": " + point.score + "/100"} className="w-full max-w-8 rounded-t-md bg-[#A53860]" style={{height: Math.max(3, point.score) + "%"}}/><span className="text-[9px] text-gray-400">{new Date(point.date + "T00:00:00").toLocaleDateString(undefined,{day:"numeric"})}</span></div>)}</div> : <p className="mt-5 text-sm text-gray-500">Your readiness trend will appear as daily snapshots are collected.</p>}
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-600"><span>Latest score: <strong className="text-[#670D2F]">{summary.readinessScore ?? "Not available"}</strong></span><span>Change vs previous snapshot: <strong className={summary.readinessChange > 0 ? "text-emerald-700" : "text-[#670D2F]"}>{summary.readinessChange === null ? "Not enough history" : (summary.readinessChange > 0 ? "+" : "") + summary.readinessChange}</strong></span></div>
            <Link to="/placement-readiness" className="mt-4 inline-block text-sm font-bold text-[#670D2F] hover:underline">Full readiness report →</Link>
          </div>
        </section>
        <p className="mt-6 text-xs text-gray-400">Analytics reflect activity saved in InterviewPath AI. Study task completion is cumulative across your saved plans; readiness history depends on daily snapshots.</p>
      </>}
    </DashboardLayout>
  );
}

export default PlacementAnalytics;
