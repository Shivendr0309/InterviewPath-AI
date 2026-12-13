import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaBriefcase, FaPlus, FaSearch, FaCalendarAlt, FaMapMarkerAlt, FaExternalLinkAlt, FaTimes, FaArrowLeft, FaFilter } from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import api from "../api/axios";

const STATUSES = [
  { value: "saved", label: "Saved" },
  { value: "applied", label: "Applied" },
  { value: "assessment", label: "Assessment" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
  { value: "withdrawn", label: "Withdrawn" },
];

const EMPTY_FORM = {
  companyName: "", role: "", status: "saved", location: "", salary: "",
  jobUrl: "", deadline: "", nextAction: "", nextActionDate: "", notes: "",
};

const STATUS_STYLES = {
  saved: "bg-slate-100 text-slate-700",
  applied: "bg-blue-50 text-blue-700",
  assessment: "bg-amber-50 text-amber-700",
  interview: "bg-purple-50 text-purple-700",
  offer: "bg-emerald-50 text-emerald-700",
  rejected: "bg-rose-50 text-rose-700",
  withdrawn: "bg-gray-100 text-gray-600",
};

function formatDate(value) {
  if (!value) return "Not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not set" : date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function ApplicationTracker() {
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [summary, setSummary] = useState({ total: 0, byStatus: {}, upcomingDeadlines: 0, active: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/applications", {
        params: { page, limit: 9, status, search: search.trim() || undefined },
      });
      setApplications(response.data.applications || []);
      setPagination(response.data.pagination || { page: 1, pages: 1, total: 0 });
      try {
        const summaryResponse = await api.get("/applications/summary");
        setSummary(summaryResponse.data.summary || { total: 0, byStatus: {}, upcomingDeadlines: 0, active: 0 });
      } catch {
        // The application list remains usable if summary analytics are temporarily unavailable.
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load applications. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    const timer = setTimeout(fetchApplications, 250);
    return () => clearTimeout(timer);
  }, [fetchApplications]);

  const counts = useMemo(() => STATUSES.reduce((result, item) => {
    result[item.value] = applications.filter((application) => application.status === item.value).length;
    return result;
  }, {}), [applications]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setNotice("");
  };

  const openEdit = (application) => {
    setEditing(application);
    setForm({
      ...EMPTY_FORM,
      ...application,
      deadline: application.deadline ? new Date(application.deadline).toISOString().slice(0, 10) : "",
      nextActionDate: application.nextActionDate ? new Date(application.nextActionDate).toISOString().slice(0, 10) : "",
      appliedAt: application.appliedAt ? new Date(application.appliedAt).toISOString().slice(0, 10) : "",
    });
    setShowForm(true);
    setNotice("");
  };

  const updateField = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submitForm = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice("");
    const payload = { ...form };
    ["deadline", "nextActionDate", "appliedAt"].forEach((field) => {
      if (!payload[field]) payload[field] = null;
    });
    try {
      if (editing) {
        await api.patch(`/applications/${editing._id}`, payload);
        setNotice("Application updated successfully.");
      } else {
        await api.post("/applications", payload);
        setNotice("Application added successfully.");
      }
      setShowForm(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      await fetchApplications();
    } catch (err) {
      setNotice(err.response?.data?.message || "Could not save the application.");
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (application, nextStatus) => {
    try {
      await api.patch(`/applications/${application._id}`, { status: nextStatus });
      await fetchApplications();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update application status.");
    }
  };

  const deleteApplication = async (application) => {
    if (!window.confirm(`Delete the ${application.companyName} application?`)) return;
    try {
      await api.delete(`/applications/${application._id}`);
      await fetchApplications();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete application.");
    }
  };

  return (
    <DashboardLayout title="Application Tracker" subtitle="Keep every opportunity, deadline and recruitment stage organized.">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-[#670D2F] hover:text-[#A53860]"><FaArrowLeft /> Back to dashboard</Link>
        <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-[#670D2F] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#3A0519]"><FaPlus /> Add application</button>
      </div>

      {notice && !showForm && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

      <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryCard label="Total applications" value={summary.total || 0} />
        <SummaryCard label="Applied" value={counts.applied || 0} />
        <SummaryCard label="Interviews" value={counts.interview || 0} />
        <SummaryCard label="Offers" value={counts.offer || 0} />
      </section>

      <section className="mb-6 rounded-2xl border border-[#F1D5E0] bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <label className="relative block">
            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A53860]" />
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search company, role or location..." className="w-full rounded-xl border border-[#EBC7D6] bg-[#FFF7FA] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#A53860] focus:ring-2 focus:ring-[#A53860]/15" />
          </label>
          <label className="flex items-center gap-2 rounded-xl border border-[#EBC7D6] px-3">
            <FaFilter className="text-[#A53860]" />
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="w-full bg-transparent py-3 text-sm text-[#3A0519] outline-none">
              <option value="all">All statuses</option>
              {STATUSES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
        </div>
      </section>

      {error && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}<button onClick={fetchApplications} className="ml-3 font-bold underline">Retry</button></div>}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-52 animate-pulse rounded-2xl border border-[#F1D5E0] bg-white" />)}</div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DDA8BC] bg-white px-5 py-14 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0F5] text-2xl text-[#A53860]"><FaBriefcase /></span>
          <h2 className="mt-4 text-lg font-extrabold text-[#3A0519]">No applications yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">Add the jobs you're interested in and track every stage of your placement journey here.</p>
          <button onClick={openCreate} className="mt-5 rounded-xl bg-[#670D2F] px-5 py-3 text-sm font-bold text-white hover:bg-[#3A0519]"><FaPlus className="mr-2 inline" />Add your first application</button>
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between"><h2 className="font-extrabold text-[#3A0519]">Your applications</h2><span className="text-xs text-gray-500">{pagination.total} total</span></div>
          <div className="grid items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
            {applications.map((application) => (
              <article key={application._id} className="flex min-w-0 flex-col rounded-2xl border border-[#F1D5E0] bg-white p-5 shadow-[0_4px_18px_rgba(58,5,25,0.035)] transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-lg font-extrabold text-[#670D2F]">{application.companyName?.charAt(0)?.toUpperCase()}</div>
                    <div className="min-w-0"><h3 className="truncate font-extrabold text-[#3A0519]">{application.companyName}</h3><p className="truncate text-xs text-gray-500">{application.role}</p></div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${STATUS_STYLES[application.status] || STATUS_STYLES.saved}`}>{application.status}</span>
                </div>
                <div className="mt-5 space-y-2 text-xs text-gray-600">
                  {application.location && <p className="flex items-center gap-2"><FaMapMarkerAlt className="text-[#A53860]" />{application.location}</p>}
                  <p className="flex items-center gap-2"><FaCalendarAlt className="text-[#A53860]" />Deadline: {formatDate(application.deadline)}</p>
                  {application.nextAction && <p className="rounded-lg bg-[#FFF7FA] p-2.5 text-[#670D2F]"><strong>Next:</strong> {application.nextAction}{application.nextActionDate ? ` · ${formatDate(application.nextActionDate)}` : ""}</p>}
                </div>
                <div className="mt-auto border-t border-[#F7E8EE] pt-4">
                  <label className="mb-3 block text-[11px] font-semibold text-gray-500">Update stage
                    <select value={application.status} onChange={(event) => changeStatus(application, event.target.value)} className="mt-1.5 w-full rounded-lg border border-[#EBC7D6] bg-white px-3 py-2 text-xs text-[#3A0519] outline-none focus:border-[#A53860]">
                      {STATUSES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                    </select>
                  </label>
                  <div className="flex items-center justify-between gap-2">
                    {application.jobUrl ? <a href={application.jobUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[#670D2F] hover:underline">Job link <FaExternalLinkAlt /></a> : <span className="text-[11px] text-gray-400">Added {formatDate(application.createdAt)}</span>}
                    <div className="flex gap-3"><button onClick={() => openEdit(application)} className="text-xs font-bold text-[#670D2F] hover:underline">Edit</button><button onClick={() => deleteApplication(application)} className="text-xs font-semibold text-rose-600 hover:underline">Delete</button></div>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {pagination.pages > 1 && <div className="mt-7 flex items-center justify-center gap-3"><button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-[#EBC7D6] px-4 py-2 text-sm font-semibold text-[#670D2F] disabled:opacity-40">Previous</button><span className="text-xs text-gray-500">Page {pagination.page} of {pagination.pages}</span><button disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-[#EBC7D6] px-4 py-2 text-sm font-semibold text-[#670D2F] disabled:opacity-40">Next</button></div>}
        </>
      )}

      {showForm && <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#210510]/55 p-3 sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}>
        <div role="dialog" aria-modal="true" aria-labelledby="application-form-title" className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#F1D5E0] px-5 py-4 sm:px-6"><div><h2 id="application-form-title" className="text-lg font-extrabold text-[#3A0519]">{editing ? "Edit application" : "Add application"}</h2><p className="mt-0.5 text-xs text-gray-500">Keep your recruitment details up to date.</p></div><button onClick={() => setShowForm(false)} aria-label="Close form" className="rounded-lg p-2 text-gray-500 hover:bg-[#FFF0F5]"><FaTimes /></button></div>
          <form onSubmit={submitForm} className="grid max-h-[75vh] gap-4 overflow-y-auto p-5 sm:grid-cols-2 sm:p-6">
            <FormField label="Company name *" name="companyName" value={form.companyName} onChange={updateField} required />
            <FormField label="Job role *" name="role" value={form.role} onChange={updateField} required />
            <FormField label="Location" name="location" value={form.location} onChange={updateField} />
            <FormField label="Salary / CTC" name="salary" value={form.salary} onChange={updateField} />
            <FormField label="Job posting URL" name="jobUrl" value={form.jobUrl} onChange={updateField} type="url" />
            <label className="block"><span className="mb-1.5 block text-xs font-semibold text-gray-600">Application status</span><select name="status" value={form.status} onChange={updateField} className="w-full rounded-xl border border-[#EBC7D6] px-3 py-2.5 text-sm outline-none focus:border-[#A53860]">{STATUSES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
            <FormField label="Deadline" name="deadline" value={form.deadline} onChange={updateField} type="date" />
            <FormField label="Next action date" name="nextActionDate" value={form.nextActionDate} onChange={updateField} type="date" />
            <FormField label="Next action" name="nextAction" value={form.nextAction} onChange={updateField} />
            <label className="block sm:col-span-2"><span className="mb-1.5 block text-xs font-semibold text-gray-600">Notes</span><textarea name="notes" value={form.notes} onChange={updateField} rows="3" maxLength="5000" className="w-full rounded-xl border border-[#EBC7D6] px-3 py-2.5 text-sm outline-none focus:border-[#A53860]" placeholder="Add assessment details, contact information or reminders..." /></label>
            <div className="flex flex-col-reverse gap-2 border-t border-[#F7E8EE] pt-4 sm:col-span-2 sm:flex-row sm:justify-end"><button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-[#EBC7D6] px-5 py-2.5 text-sm font-semibold text-[#670D2F]">Cancel</button><button disabled={saving} type="submit" className="rounded-xl bg-[#670D2F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#3A0519] disabled:opacity-60">{saving ? "Saving..." : editing ? "Save changes" : "Add application"}</button></div>
            {notice && <p role="alert" className="text-sm text-rose-600 sm:col-span-2">{notice}</p>}
          </form>
        </div>
      </div>}
    </DashboardLayout>
  );
}

function SummaryCard({ label, value }) {
  return <div className="rounded-2xl border border-[#F1D5E0] bg-white p-4 shadow-sm"><p className="text-xs font-medium text-gray-500">{label}</p><p className="mt-1 text-2xl font-extrabold tabular-nums text-[#3A0519]">{value}</p></div>;
}

function FormField({ label, name, value, onChange, type = "text", required = false }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-gray-600">{label}</span><input name={name} value={value || ""} onChange={onChange} type={type} required={required} maxLength={name === "jobUrl" ? 2048 : 300} className="w-full rounded-xl border border-[#EBC7D6] px-3 py-2.5 text-sm outline-none transition focus:border-[#A53860] focus:ring-2 focus:ring-[#A53860]/10" /></label>;
}

export default ApplicationTracker;
