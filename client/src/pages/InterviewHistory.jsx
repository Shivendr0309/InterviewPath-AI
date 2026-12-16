import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaRedoAlt } from "react-icons/fa";
import { FaMicrophone, FaHistory, FaChevronDown, FaChevronUp, FaCalendarAlt, FaBuilding, FaCheckCircle } from "react-icons/fa";
import api from "../api/axios";
import DashboardLayout from "../components/DashboardLayout";

const formatDate = (value) => value && !Number.isNaN(new Date(value).getTime()) ? new Date(value).toLocaleString(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
}) : "Date unavailable";

function InterviewHistory() {
  const [sessions, setSessions] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;
    const loadHistory = async () => {
      try {
        const response = await api.get("/interview/history");
        if (active) setSessions(response.data.sessions || []);
      } catch (err) {
        if (active) setError(err.response?.data?.message || "Unable to load your interview history.");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHistory();
    return () => { active = false; };
  }, [retryKey]);

  return (
    <DashboardLayout title="Interview History" subtitle="Review completed mock interviews, scores, and answer-level feedback.">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FCE5ED] text-[#670D2F]"><FaHistory /></span>
          <div><h1 className="text-xl font-bold text-[#3A0519]">Your interview attempts</h1><p className="text-sm text-gray-500">Showing your 25 most recent completed sessions.</p></div>
        </div>
        <Link to="/mock-interview" className="inline-flex items-center gap-2 rounded-xl bg-[#670D2F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#3A0519]"><FaMicrophone /> Start an interview</Link>
      </div>

      {loading && <div aria-live="polite" className="space-y-3">{[0,1,2].map((item) => <div key={item} className="animate-pulse rounded-2xl border border-[#F1D5E0] bg-white p-5"><div className="h-4 w-1/3 rounded bg-[#FCE5ED]" /><div className="mt-3 h-3 w-1/2 rounded bg-[#FFF0F5]" /></div>)}</div>}
      {!loading && error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"><span>{error}</span><button type="button" onClick={() => { setError(""); setLoading(true); setRetryKey((value) => value + 1); }} className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 font-semibold text-red-700 hover:bg-red-100"><FaRedoAlt /> Try again</button></div>}
      {!loading && !error && sessions.length === 0 && (
        <div className="rounded-2xl border border-[#F1D5E0] bg-white px-6 py-14 text-center">
          <FaMicrophone className="mx-auto text-3xl text-[#A53860]" />
          <h2 className="mt-4 text-lg font-bold text-[#3A0519]">No completed interviews yet</h2>
          <p className="mt-2 text-sm text-gray-500">Your completed mock interviews will appear here with scores and feedback.</p>
          <Link to="/mock-interview" className="mt-5 inline-flex rounded-xl bg-[#670D2F] px-5 py-3 text-sm font-semibold text-white">Start your first interview</Link>
        </div>
      )}

      <div className="space-y-4">
        {sessions.map((session) => {
          const expanded = expandedId === session._id;
          return (
            <article key={session._id} className="overflow-hidden rounded-2xl border border-[#F1D5E0] bg-white shadow-sm">
              <button type="button" onClick={() => setExpandedId(expanded ? null : session._id)} aria-expanded={expanded} className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-left hover:bg-[#FFFBFC]">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h2 className="text-base font-bold text-[#3A0519]">{session.role}</h2>{session.company && <span className="inline-flex items-center gap-1 text-xs text-gray-500"><FaBuilding /> {session.company}</span>}</div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500"><span className="inline-flex items-center gap-1"><FaCalendarAlt /> {formatDate(session.createdAt)}</span><span>{session.interviewType} · {session.questionType} · {session.difficulty}</span><span>{session.responses?.length || 0} answers</span></div>
                </div>
                <div className="flex items-center gap-4"><div className="text-right"><p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Overall score</p><p className="text-2xl font-bold text-[#A53860]">{Number(session.overallScore || 0).toFixed(1)}<span className="text-sm text-gray-400">/10</span></p></div>{expanded ? <FaChevronUp className="text-[#A53860]" /> : <FaChevronDown className="text-[#A53860]" />}</div>
              </button>
              {expanded && (
                <div className="border-t border-[#F1D5E0] bg-[#FFFBFC] p-5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[["Technical", session.technicalScore], ["Problem solving", session.problemSolvingScore], ["Communication", session.communicationScore]].map(([label, score]) => <div key={label} className="rounded-xl border border-[#F1D5E0] bg-white p-3"><p className="text-xs text-gray-500">{label}</p><p className="mt-1 text-xl font-bold text-[#670D2F]">{Number(score || 0).toFixed(1)}/10</p></div>)}
                  </div>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <HistoryList title="Strengths" items={session.strengths} />
                    <HistoryList title="Areas to improve" items={session.weakAreas} />
                    <HistoryList title="Recommendations" items={session.recommendations} />
                    <div className="rounded-xl border border-[#F1D5E0] bg-white p-4"><h3 className="mb-2 text-sm font-bold text-[#670D2F]">Overall feedback</h3><p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-600">{session.overallFeedback || "No overall feedback saved."}</p></div>
                  </div>
                  <div className="mt-4 space-y-3">
                    <h3 className="text-sm font-bold text-[#3A0519]">Question-by-question review</h3>
                    {(session.responses || []).map((item, index) => {
                      const feedback = session.questionFeedback?.[index];
                      return <div key={item._id || item.questionId || index} className="rounded-xl border border-[#F1D5E0] bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold text-gray-900">Q{index + 1}. {item.question}</p>{feedback && <span className="rounded-full bg-[#FCE5ED] px-3 py-1 text-xs font-bold text-[#670D2F]">{feedback.score}/10</span>}</div>
                        <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600"><span className="font-semibold text-gray-800">Your answer: </span>{item.answer}</p>
                        {feedback && <div className="mt-3 border-t border-[#FCE5ED] pt-3"><p className="text-sm text-gray-700">{feedback.feedback}</p>{feedback.improvements?.length > 0 && <HistoryList title="Improve next time" items={feedback.improvements} />}{feedback.idealAnswer && <p className="mt-2 text-sm text-gray-600"><span className="font-semibold text-[#670D2F]">Stronger approach: </span>{feedback.idealAnswer}</p>}</div>}
                      </div>;
                    })}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </DashboardLayout>
  );
}

function HistoryList({ title, items = [] }) {
  return <div className="rounded-xl border border-[#F1D5E0] bg-white p-4"><h3 className="mb-2 text-sm font-bold text-[#670D2F]">{title}</h3>{items.length ? <ul className="space-y-1.5 text-sm text-gray-600">{items.map((item, index) => <li key={index} className="flex gap-2"><FaCheckCircle className="mt-1 shrink-0 text-[#A53860]" /><span>{item}</span></li>)}</ul> : <p className="text-sm text-gray-400">No items recorded.</p>}</div>;
}

export default InterviewHistory;
