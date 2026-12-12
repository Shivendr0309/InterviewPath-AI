import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/axios";

import {
  FaHome,
  FaUser,
  FaBuilding,
  FaRoute,
  FaMicrophone,
  FaFileAlt,
  FaCode,
  FaSignOutAlt,
  FaChartLine,
  FaBookOpen,
  FaChevronLeft,
  FaChevronRight,
  FaBriefcase,
  FaUsers,
  FaHistory,
  FaArrowRight,
  FaCheck,
  FaBolt,
} from "react-icons/fa";

function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navigate = useNavigate();

  // =====================================================
  // FETCH DASHBOARD DATA
  // =====================================================

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          setLoading(false);
          navigate("/login");
          return;
        }

        const response = await api.get("/dashboard");
        setDashboardData(response.data.data);
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  // =====================================================
  // FETCH CURRENT USER
  // =====================================================

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) return;

        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch (error) {
        console.error("User fetch error:", error);
      }
    };

    fetchCurrentUser();
  }, []);

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // =====================================================
  // USER DATA
  // =====================================================

  const userName =
    user?.fullName ||
    user?.name ||
    "User";

  const firstName = userName.split(" ")[0];

  const userInitial =
    userName.charAt(0).toUpperCase();

  const profileImage =
    user?.profileImage ||
    user?.image ||
    null;

  // =====================================================
  // DASHBOARD DATA
  // =====================================================

  const atsScore =
    dashboardData?.resume?.atsScore ?? 0;

  const interviewCount =
    dashboardData?.interviews?.count ?? 0;

  const latestInterviewScore =
    dashboardData?.interviews?.latestScore ?? null;

  const latestInterviewRole =
    dashboardData?.interviews?.latestRole ?? null;

  const studyPlanExists =
    dashboardData?.studyPlan?.exists ?? false;

  const studyPlanTopic =
    dashboardData?.studyPlan?.topic ?? null;

  const studyPlanDays =
    dashboardData?.studyPlan?.days ?? 0;

  const studyPlanHours =
    dashboardData?.studyPlan?.hoursPerDay ?? 0;

  // =====================================================
  // STATUS
  // =====================================================

  const atsStatus =
    atsScore >= 80
      ? "Excellent"
      : atsScore >= 60
      ? "Good"
      : atsScore > 0
      ? "Needs Improvement"
      : "Not Analyzed";

  const interviewStatus =
    latestInterviewScore === null
      ? "Not Started"
      : latestInterviewScore >= 8
      ? "Strong"
      : latestInterviewScore >= 6
      ? "Good"
      : "Keep Practicing";

  // =====================================================
  // NAVIGATION
  // =====================================================

  const navItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: <FaHome />,
    },
    {
      name: "Profile",
      path: "/profile",
      icon: <FaUser />,
    },
    {
      name: "Companies",
      path: "/companies",
      icon: <FaBuilding />,
    },
    {
      name: "Roadmaps",
      path: "/study-planner",
      icon: <FaRoute />,
    },
    {
      name: "AI Mock Interview",
      path: "/mock-interview",
      icon: <FaMicrophone />,
    },
    {
      name: "AI Resume Analyzer",
      path: "/resume-analyzer",
      icon: <FaFileAlt />,
    },
    {
      name: "Coding Practice",
      path: "/coding-practice",
      icon: <FaCode />,
    },
    {
      name: "Role Explorer",
      path: "/role-explorer",
      icon: <FaBriefcase />,
    },
    {
      name: "Interview Community",
      path: "/interview-community",
      icon: <FaUsers />,
    },
    {
      name: "History",
      path: "/history",
      icon: <FaHistory />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FFF7FA] text-[#3A0519]">
      <aside className={`fixed inset-y-0 left-0 z-30 hidden flex-col bg-[#3A0519] text-white transition-all duration-300 md:flex ${sidebarOpen ? "w-64" : "w-[76px]"}`}>
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <Link to="/dashboard" className="truncate text-lg font-extrabold tracking-tight">{sidebarOpen ? "InterviewPath AI" : "IP"}</Link>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/70 transition hover:bg-white/10 hover:text-white">
            {sidebarOpen ? <FaChevronLeft /> : <FaChevronRight />}
          </button>
        </div>
        {sidebarOpen && <p className="px-5 pb-2 pt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Workspace</p>}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const isActive = item.path === "/dashboard";
            return (
              <Link key={item.name} to={item.path} title={!sidebarOpen ? item.name : ""} className={`flex items-center gap-3 rounded-xl px-3 py-3 transition ${isActive ? "bg-white text-[#670D2F] shadow-sm" : "text-white/70 hover:bg-white/10 hover:text-white"} ${!sidebarOpen ? "justify-center" : ""}`}>
                <span className="shrink-0 text-base">{item.icon}</span>
                {sidebarOpen && <span className="truncate text-xs font-semibold">{item.name}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-3">
          <button onClick={handleLogout} title={!sidebarOpen ? "Logout" : ""} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-white/70 transition hover:bg-white/10 hover:text-white ${!sidebarOpen ? "justify-center" : ""}`}>
            <FaSignOutAlt />{sidebarOpen && <span className="text-xs font-semibold">Logout</span>}
          </button>
        </div>
      </aside>

      <main className={`min-w-0 transition-all duration-300 ${sidebarOpen ? "md:ml-64" : "md:ml-[76px]"}`}>
        <header className="sticky top-0 z-20 border-b border-[#F1D5E0] bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-3.5 sm:px-8">
            <div className="flex items-center gap-3">
              <Link to="/home" className="flex h-9 items-center gap-2 rounded-lg border border-[#F1D5E0] px-3 text-xs font-semibold text-[#670D2F] transition hover:bg-[#FFF7FA]"><FaHome /> Home</Link>
              <span className="hidden h-7 w-px bg-[#F1D5E0] sm:block" />
              <div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A53860]">Candidate workspace</p><h2 className="text-sm font-bold text-[#3A0519]">Dashboard</h2></div>
            </div>
            <button onClick={() => navigate("/profile")} className="flex items-center gap-2.5 rounded-full border border-[#F1D5E0] bg-white py-1 pl-1 pr-3 transition hover:border-[#A53860]">
              <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[#670D2F] text-xs font-bold text-white">{profileImage ? <img src={profileImage} alt={userName} className="h-full w-full object-cover" /> : userInitial}</span>
              <span className="hidden text-left sm:block"><span className="block max-w-[130px] truncate text-xs font-bold text-[#3A0519]">{userName}</span><span className="block text-[10px] text-gray-500">{user?.role === "admin" ? "Administrator" : "Candidate"}</span></span>
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-6 px-5 py-6 sm:px-8 sm:py-8">
          <section className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,0.75fr)]">
            <div className="relative overflow-hidden rounded-[26px] bg-[#670D2F] p-6 text-white shadow-sm sm:p-8">
              <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[34px] border-white/5" />
              <div className="pointer-events-none absolute -bottom-28 right-28 h-56 w-56 rounded-full bg-[#A53860]/40 blur-2xl" />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/85"><FaBolt /> Your preparation space</span>
                <h1 className="mt-5 max-w-2xl text-3xl font-extrabold leading-tight sm:text-4xl">Let's get you <span className="text-[#EF88AD]">interview-ready,</span> {firstName}.</h1>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">Your next opportunity starts with one focused step. Pick up where you left off or build momentum with a new practice session.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/mock-interview" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-extrabold text-[#670D2F] transition hover:bg-[#FFF7FA]"><FaMicrophone /> Start mock interview <FaArrowRight className="text-[10px]" /></Link>
                  <Link to="/study-planner" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-3 text-xs font-bold text-white transition hover:bg-white/10"><FaRoute /> Open study planner</Link>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-[26px] border border-[#F1D5E0] bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div><p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#A53860]">Resume readiness</p><h2 className="mt-1 text-lg font-extrabold text-[#3A0519]">ATS score</h2></div>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#A53860]"><FaFileAlt /></span>
              </div>
              <div className="mt-4 flex items-end gap-2"><span className="text-5xl font-black tracking-tight text-[#670D2F]">{loading ? "—" : atsScore}</span><span className="pb-1.5 text-sm font-semibold text-gray-400">/ 100</span></div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860] transition-all duration-700" style={{ width: `${Math.min(Math.max(atsScore, 0), 100)}%` }} /></div>
              <div className="mt-3 flex items-center justify-between gap-2"><span className="text-xs text-gray-500">{atsStatus}</span><Link to="/resume-analyzer" className="text-xs font-bold text-[#670D2F] hover:underline">{dashboardData?.resume ? "View report" : "Analyze resume"} <FaArrowRight className="ml-1 inline text-[9px]" /></Link></div>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#F1D5E0] bg-white p-4"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-gray-500">Mock interviews</span><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF0F5] text-[#A53860]"><FaMicrophone /></span></div><p className="mt-2 text-2xl font-extrabold text-[#3A0519]">{loading ? "—" : interviewCount}</p><p className="mt-1 text-[11px] text-gray-400">{latestInterviewScore !== null ? `Latest score: ${latestInterviewScore}/10` : "Your practice starts here"}</p></div>
            <div className="rounded-2xl border border-[#F1D5E0] bg-white p-4"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-gray-500">Study roadmap</span><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF0F5] text-[#A53860]"><FaRoute /></span></div><p className="mt-2 truncate text-lg font-extrabold text-[#3A0519]">{loading ? "—" : studyPlanExists ? studyPlanTopic : "Not created"}</p><p className="mt-1 text-[11px] text-gray-400">{studyPlanExists ? `${studyPlanDays} days · ${studyPlanHours} hrs/day` : "Create a focused learning plan"}</p></div>
            <div className="rounded-2xl border border-[#F1D5E0] bg-white p-4"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-gray-500">Latest interview</span><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF0F5] text-[#A53860]"><FaChartLine /></span></div><p className="mt-2 text-2xl font-extrabold text-[#3A0519]">{latestInterviewScore !== null ? `${latestInterviewScore}/10` : "—"}</p><p className="mt-1 truncate text-[11px] text-gray-400">{latestInterviewRole || "No completed session yet"}</p></div>
          </section>

          <section>
            <div className="mb-3 flex items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A53860]">Choose your next move</p><h2 className="mt-1 text-xl font-extrabold text-[#3A0519]">Preparation toolkit</h2></div><span className="hidden text-xs text-gray-400 sm:block">Everything in one workspace</span></div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <QuickAction to="/resume-analyzer" icon={<FaFileAlt />} title="Resume Analyzer" description="Improve your ATS score" />
              <QuickAction to="/mock-interview" icon={<FaMicrophone />} title="AI Mock Interview" description="Practice role-specific questions" />
              <QuickAction to="/study-planner" icon={<FaRoute />} title="Study Planner" description="Build a learning roadmap" />
              <QuickAction to="/coding-practice" icon={<FaCode />} title="Coding Practice" description="Strengthen DSA skills" />
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
            <div className="rounded-2xl border border-[#F1D5E0] bg-white p-5 sm:p-6">
              <div className="mb-5"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#A53860]">Your momentum</p><h2 className="mt-1 text-lg font-extrabold text-[#3A0519]">Preparation checklist</h2><p className="mt-1 text-xs text-gray-500">Track the key steps in your interview preparation.</p></div>
              <div className="space-y-4">
                <ProgressItem title="Resume analysis" description="Review your resume and ATS score." current={dashboardData?.resume ? 1 : 0} total={1} icon={<FaFileAlt />} />
                <ProgressItem title="Mock interview" description="Complete an AI-powered practice session." current={interviewCount > 0 ? 1 : 0} total={1} icon={<FaMicrophone />} />
                <ProgressItem title="Study roadmap" description={studyPlanExists ? `Learning ${studyPlanTopic}` : "Create a personalized learning plan."} current={studyPlanExists ? 1 : 0} total={1} icon={<FaRoute />} />
              </div>
            </div>
            <div className="relative overflow-hidden rounded-2xl border border-[#F1D5E0] bg-[#FFF0F5] p-5 sm:p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#A53860]"><FaBookOpen /></span>
              <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#A53860]">Personalized roadmap</p>
              <h2 className="mt-2 text-xl font-extrabold leading-snug text-[#3A0519]">{studyPlanExists ? studyPlanTopic : "Turn your goals into a plan."}</h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">{studyPlanExists ? `${studyPlanDays} days planned · ${studyPlanHours} hours each day. Keep your learning streak moving.` : "Choose your target role and build a structured path to get there."}</p>
              <Link to="/study-planner" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#670D2F] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#3A0519]">{studyPlanExists ? "Continue roadmap" : "Create my roadmap"} <FaArrowRight className="text-[10px]" /></Link>
            </div>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1D5E0] pt-4 text-[10px] text-gray-400"><span>InterviewPath AI · Your career preparation workspace</span><Link to="/profile" className="font-semibold text-[#670D2F] hover:underline">Manage profile</Link></footer>
        </div>
      </main>
    </div>
  );
}

// =====================================================
// SECTION HEADING
// =====================================================

function SectionHeading({ title, description }) {
  return (
    <div className="mb-5">

      <h2 className="
        text-xl
        font-bold
        text-[var(--text)]
      ">
        {title}
      </h2>

      <p className="
        text-sm
        text-gray-500
        mt-1
      ">
        {description}
      </p>

    </div>
  );
}

// =====================================================
// OVERVIEW CARD
// =====================================================

function OverviewCard({
  icon,
  label,
  value,
  status,
  description,
  progress,
  primary = false,
}) {
  return (
    <div className="
      bg-white
      border border-[var(--secondary)]
      rounded-2xl
      p-5
      hover:shadow-md
      transition
    ">

      <div className="flex items-center justify-between">

        <div className="
          w-10 h-10
          rounded-xl
          bg-[var(--background)]
          text-[var(--primary)]
          flex items-center justify-center
        ">
          {icon}
        </div>

        <span className="
          text-xs
          font-semibold
          text-[var(--primary)]
        ">
          {status}
        </span>

      </div>

      <p className="
        text-sm
        text-gray-500
        mt-5
      ">
        {label}
      </p>

      <h3
        className={`
          font-bold
          mt-1
          ${
            primary
              ? "text-3xl text-[var(--primary)]"
              : "text-xl text-[var(--text)]"
          }
        `}
      >
        {value}
      </h3>

      {progress !== undefined && (
        <div className="
          h-1.5
          bg-[var(--background)]
          rounded-full
          mt-4
          overflow-hidden
        ">
          <div
            className="
              h-full
              bg-[var(--primary)]
              rounded-full
            "
            style={{
              width: `${Math.min(
                Math.max(progress, 0),
                100
              )}%`,
            }}
          />
        </div>
      )}

      <p className="
        text-xs
        text-gray-500
        mt-3
        line-clamp-2
      ">
        {description}
      </p>

    </div>
  );
}

// =====================================================
// PROGRESS ITEM
// =====================================================

function ProgressItem({
  title,
  description,
  current,
  total,
  icon,
}) {
  const percentage =
    total > 0
      ? (current / total) * 100
      : 0;

  const completed = current >= total;

  return (
    <div>

      <div className="
        flex
        justify-between
        items-center
        gap-4
        mb-2
      ">

        <div className="flex items-center gap-3 min-w-0">

          <div className="
            w-10 h-10
            shrink-0
            rounded-xl
            bg-[var(--background)]
            text-[var(--primary)]
            flex items-center justify-center
          ">
            {completed ? (
              <FaCheck className="text-sm" />
            ) : (
              icon
            )}
          </div>

          <div className="min-w-0">

            <p className="
              font-semibold
              text-[var(--text)]
              text-sm
            ">
              {title}
            </p>

            <p className="
              text-xs
              text-gray-500
              mt-0.5
              truncate
            ">
              {description}
            </p>

          </div>

        </div>

        <span className="
          shrink-0
          text-xs
          font-semibold
          text-gray-500
        ">
          {completed ? "Complete" : `${current}/${total}`}
        </span>

      </div>

      <div className="
        ml-13
        h-2
        bg-[var(--background)]
        rounded-full
        overflow-hidden
      ">

        <div
          className="
            h-full
            bg-[var(--primary)]
            rounded-full
            transition-all duration-500
          "
          style={{
            width: `${percentage}%`,
          }}
        />

      </div>

    </div>
  );
}

// =====================================================
// QUICK ACTION
// =====================================================

function QuickAction({
  to,
  icon,
  title,
  description,
}) {
  return (
    <Link
      to={to}
      className="
        group
        bg-white
        border border-[var(--secondary)]
        rounded-2xl
        p-5
        hover:-translate-y-1
        hover:shadow-md
        transition-all
      "
    >

      <div className="
        w-11 h-11
        rounded-xl
        bg-[var(--background)]
        text-[var(--primary)]
        flex items-center justify-center
        text-lg
        group-hover:bg-[var(--primary)]
        group-hover:text-white
        transition
      ">
        {icon}
      </div>

      <h3 className="
        font-semibold
        text-[var(--text)]
        mt-4
      ">
        {title}
      </h3>

      <div className="
        flex items-center justify-between
        mt-2
      ">

        <p className="
          text-sm
          text-gray-500
        ">
          {description}
        </p>

        <FaArrowRight className="
          text-xs
          text-[var(--primary)]
          group-hover:translate-x-1
          transition
        " />

      </div>

    </Link>
  );
}

export default Dashboard;