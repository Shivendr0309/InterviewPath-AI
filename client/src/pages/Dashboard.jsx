import { Link, useNavigate, useLocation } from "react-router-dom";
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
  FaBell,
  FaSearch,
  FaCalendarAlt,
  FaBullseye,
  FaLaptop,
  FaChevronDown,
  FaTimes,
  FaClock,
  FaBars,
} from "react-icons/fa";

function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [placementData, setPlacementData] = useState(null);
  const [placementLoading, setPlacementLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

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

  useEffect(() => {
    let active = true;
    const fetchPlacementData = async () => {
      try {
        const response = await api.get("/placement-intelligence");
        if (active) setPlacementData(response.data.data);
      } catch (error) {
        console.error("Placement overview fetch error:", error);
      } finally {
        if (active) setPlacementLoading(false);
      }
    };
    fetchPlacementData();
    return () => { active = false; };
  }, []);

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
      name: "Placement Readiness",
      path: "/placement-readiness",
      icon: <FaBullseye />,
    },
    {
      name: "Applications",
      path: "/applications",
      icon: <FaBriefcase />,
    },
    {
      name: "Preparation History",
      path: "/preparation-history",
      icon: <FaHistory />,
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
      name: "CodeLab",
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
      path: "/interview-experiences",
      icon: <FaUsers />,
    },
    {
      name: "Interview History",
      path: "/interview-history",
      icon: <FaHistory />,
    },
  ];

  const recentItems = [
    ...(latestInterviewRole ? [{ icon: <FaMicrophone />, title: `Mock interview · ${latestInterviewRole}`, detail: latestInterviewScore !== null ? `Latest score: ${latestInterviewScore}/10` : "Interview session recorded", to: "/interview-history" }] : []),
    ...(dashboardData?.resume ? [{ icon: <FaFileAlt />, title: "Resume analysis", detail: atsScore > 0 ? `ATS score: ${atsScore}/100` : "Resume uploaded", to: "/resume-analyzer" }] : []),
    ...(studyPlanExists ? [{ icon: <FaRoute />, title: `Study plan · ${studyPlanTopic || "Your roadmap"}`, detail: `${studyPlanDays} days · ${studyPlanHours} hours/day`, to: "/study-planner" }] : []),
  ];

  const nextSteps = [
    { title: "Analyze your resume", detail: dashboardData?.resume ? "Resume analysis is available" : "Get an ATS-focused review", done: Boolean(dashboardData?.resume), to: "/resume-analyzer" },
    { title: "Complete a mock interview", detail: interviewCount > 0 ? `${interviewCount} session${interviewCount === 1 ? "" : "s"} completed` : "Practice answering role-based questions", done: interviewCount > 0, to: "/mock-interview" },
    { title: "Build your study roadmap", detail: studyPlanExists ? `Plan created: ${studyPlanTopic || "Your roadmap"}` : "Create a structured preparation plan", done: studyPlanExists, to: "/study-planner" },
  ];

  const filteredNavItems = navItems.filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#FFFBFC] text-[#3A0519] selection:bg-[#FCE5ED] selection:text-[#670D2F]">
      {mobileNavOpen && <button aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} className="fixed inset-0 z-30 bg-black/40 md:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-[#3A0519] text-white transition-all duration-300 ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 ${sidebarOpen ? "w-[252px]" : "w-[76px]"}`}>
        <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-white/10 px-4">
          <Link to="/dashboard" className="flex min-w-0 items-center gap-2.5 overflow-hidden">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg font-black">IP</span>
            {sidebarOpen && <span className="truncate text-[15px] font-extrabold tracking-tight">InterviewPath AI</span>}
          </Link>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"} className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white/80 transition hover:bg-white/20 md:flex">
            {sidebarOpen ? <FaChevronLeft /> : <FaChevronRight />}
          </button>
          <button onClick={() => setMobileNavOpen(false)} className="flex h-8 w-8 items-center justify-center rounded-lg text-white md:hidden"><FaTimes /></button>
        </div>
        {sidebarOpen && <p className="px-5 pb-2 pt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Workspace</p>}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== "/dashboard" && location.pathname.startsWith(`${item.path}/`));
            return (
              <Link onClick={() => setMobileNavOpen(false)} key={item.name} to={item.path} title={!sidebarOpen ? item.name : ""} className={`flex items-center gap-3 rounded-xl px-3 py-3 transition ${isActive ? "bg-[#A53860] text-white shadow-sm" : "text-white/75 hover:bg-white/10 hover:text-white"} ${!sidebarOpen ? "justify-center" : ""}`}>
                <span className="shrink-0 text-base">{item.icon}</span>
                {sidebarOpen && <span className="truncate text-xs font-semibold">{item.name}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-3">
          <Link to="/profile" className={`mb-1 flex items-center gap-3 rounded-xl px-3 py-3 text-white/70 transition hover:bg-white/10 hover:text-white ${!sidebarOpen ? "justify-center" : ""}`}><FaUser />{sidebarOpen && <span className="text-xs font-semibold">Settings & profile</span>}</Link>
          <button onClick={handleLogout} title={!sidebarOpen ? "Logout" : ""} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-white/70 transition hover:bg-white/10 hover:text-white ${!sidebarOpen ? "justify-center" : ""}`}>
            <FaSignOutAlt />{sidebarOpen && <span className="text-xs font-semibold">Logout</span>}
          </button>
        </div>
      </aside>

      <main className={`min-w-0 transition-all duration-300 ${sidebarOpen ? "md:ml-[252px]" : "md:ml-[76px]"}`}>
        <header className="sticky top-0 z-20 border-b border-[#F1D5E0] bg-white/95 backdrop-blur">
          <div className="flex h-[68px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button onClick={() => setMobileNavOpen(true)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#F1D5E0] text-[#670D2F] md:hidden"><FaBars /></button>
              <div className="relative w-full max-w-[560px]">
                <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#A53860]" />
                <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search tools and sections..." className="h-10 w-full rounded-xl border border-[#EADDE2] bg-[#FFFBFC] pl-10 pr-4 text-xs text-[#3A0519] outline-none transition placeholder:text-gray-400 focus:border-[#A53860] focus:bg-white focus:ring-2 focus:ring-[#FCE5ED]" />
                {searchQuery && <div className="absolute left-0 right-0 top-12 z-30 overflow-hidden rounded-xl border border-[#F1D5E0] bg-white p-1.5 shadow-xl">{filteredNavItems.length ? filteredNavItems.map((item) => <Link key={item.path} to={item.path} onClick={() => setSearchQuery("")} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold text-[#3A0519] hover:bg-[#FFF0F5]"><span className="text-[#A53860]">{item.icon}</span>{item.name}<FaArrowRight className="ml-auto text-[10px] text-gray-400" /></Link>) : <p className="px-3 py-3 text-xs text-gray-500">No matching sections found.</p>}</div>}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-3 sm:gap-5">
              <span aria-label="Notifications" title="Notifications" className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#670D2F]"><FaBell className="text-lg" /><span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#EF88AD]" /></span>
              <span className="hidden h-8 w-px bg-[#F1D5E0] sm:block" />
              <button onClick={() => navigate("/profile")} className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-1 transition hover:bg-[#FFF7FA] sm:pr-2">
                <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#670D2F] text-xs font-bold text-white">{profileImage ? <img src={profileImage} alt={userName} className="h-full w-full object-cover" /> : userInitial}</span>
                <span className="hidden text-left sm:block"><span className="block max-w-[140px] truncate text-xs font-bold text-[#3A0519]">{userName}</span><span className="block text-[10px] text-gray-500">{user?.role === "admin" ? "Administrator" : "Candidate"}</span></span>
                <FaChevronDown className="hidden text-[10px] text-gray-500 sm:block" />
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1600px] space-y-5 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <section className="grid gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(340px,0.95fr)]">
            <div className="relative flex min-h-[220px] flex-col justify-center overflow-hidden rounded-[22px] border border-[#F5D8E3] bg-gradient-to-r from-[#FFF0F5] via-[#FCE5ED] to-[#F8DCE7] p-6 sm:p-7">
              <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[28px] border-white/35" />
              <div className="pointer-events-none absolute -bottom-24 right-28 h-52 w-52 rounded-full bg-[#EF88AD]/20 blur-2xl" />
              <div className="relative z-10 max-w-[650px]">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#A53860]">Your career workspace</p>
                <h1 className="mt-2 text-2xl font-extrabold leading-tight text-[#3A0519] sm:text-[30px]">Good {new Date().getHours() < 12 ? "Morning" : new Date().getHours() < 17 ? "Afternoon" : "Evening"}, {firstName} <span>👋</span></h1>
                <p className="mt-2 max-w-lg text-sm leading-5 text-[#684653]">Keep going. Prepare, practice and get interview ready with the power of AI.</p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link to="/mock-interview" className="inline-flex items-center gap-2 rounded-xl bg-[#670D2F] px-4 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#3A0519]"><FaMicrophone /> Start mock interview <FaArrowRight className="text-[10px]" /></Link>
                  <Link to="/resume-analyzer" className="inline-flex items-center gap-2 rounded-xl border border-[#A53860]/60 bg-white/75 px-4 py-3 text-xs font-bold text-[#670D2F] transition hover:bg-white"><FaFileAlt /> Analyze resume</Link>
                </div>
              </div>
              <div className="pointer-events-none absolute bottom-0 right-3 hidden h-[90%] w-[34%] items-end justify-center opacity-25 lg:flex">
                <div className="mb-5 flex h-28 w-full max-w-[240px] items-center justify-center rounded-t-2xl border-[5px] border-[#670D2F] bg-[#3A0519] text-center text-xs font-extrabold text-white shadow-xl"><span>▮▮▮<br/>InterviewPath AI</span></div>
              </div>
            </div>

            <div className="rounded-[22px] border border-[#F1D5E0] bg-white p-5 shadow-[0_4px_18px_rgba(58,5,25,0.04)]">
              <div className="flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A53860]">Your preparation snapshot</p><h2 className="mt-1 text-base font-extrabold text-[#3A0519]">Resume readiness</h2></div><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#A53860]"><FaChartLine /></span></div>
              <div className="mt-4 flex items-center gap-5">
                <div className="relative flex h-[116px] w-[116px] shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(#A53860 ${Math.min(Math.max(atsScore,0),100)}%, #FCE5ED 0)` }}>
                  <div className="flex h-[88px] w-[88px] flex-col items-center justify-center rounded-full bg-white"><span className="text-3xl font-black text-[#670D2F]">{loading ? "—" : atsScore}</span><span className="text-[10px] text-gray-400">out of 100</span></div>
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  <div><div className="flex justify-between gap-2 text-[11px]"><span className="text-gray-600">Resume ATS</span><strong className="text-[#670D2F]">{loading ? "—" : atsScore > 0 ? `${atsScore}%` : "Not scored"}</strong></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860]" style={{width:`${Math.min(Math.max(atsScore,0),100)}%`}} /></div></div>
                  <div><div className="flex justify-between gap-2 text-[11px]"><span className="text-gray-600">Interview sessions</span><strong className="text-[#670D2F]">{loading ? "—" : interviewCount}</strong></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860]" style={{width: interviewCount > 0 ? "100%" : "0%"}} /></div></div>
                  <div><div className="flex justify-between gap-2 text-[11px]"><span className="text-gray-600">Study roadmap</span><strong className="text-[#670D2F]">{loading ? "—" : studyPlanExists ? "Created" : "Not set"}</strong></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860]" style={{width:studyPlanExists ? "100%" : "0%"}} /></div></div>
                </div>
              </div>
              <Link to="/resume-analyzer" className="mt-4 inline-flex text-[11px] font-bold text-[#670D2F] hover:underline">{dashboardData?.resume ? "View resume report" : "Analyze your resume"} <FaArrowRight className="ml-1 mt-0.5 inline" /></Link>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard icon={<FaMicrophone />} label="Mock interviews" value={loading ? "—" : interviewCount} detail={latestInterviewScore !== null ? `Latest score: ${latestInterviewScore}/10` : "Practice your first session"} to="/history" />
            <MetricCard icon={<FaFileAlt />} label="Resume analysis" value={loading ? "—" : dashboardData?.resume ? "Ready" : "Not yet"} detail={dashboardData?.resume ? "Resume report available" : "No resume analyzed yet"} to="/resume-analyzer" />
            <MetricCard icon={<FaCalendarAlt />} label="Study roadmap" value={loading ? "—" : studyPlanExists ? "Active" : "Not set"} detail={studyPlanExists ? `${studyPlanDays} days · ${studyPlanHours} hrs/day` : "Plan your preparation"} to="/study-planner" />
            <MetricCard icon={<FaCode />} label="Latest interview" value={latestInterviewScore !== null ? `${latestInterviewScore}/10` : "—"} detail={latestInterviewRole || "No completed session"} to="/history" />
          </section>

          <section className="grid gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.9fr)]">
            <div className="rounded-[20px] border border-[#F1D5E0] bg-white p-5 shadow-[0_4px_18px_rgba(58,5,25,0.035)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A53860]">Placement command center</p><h2 className="mt-1 text-lg font-extrabold text-[#3A0519]">Your placement readiness</h2><p className="mt-1 text-xs text-gray-500">A live view of your resume, coding, interviews and study consistency.</p></div>
                <Link to="/placement-readiness" className="text-xs font-bold text-[#670D2F] hover:underline">View full report <FaArrowRight className="ml-1 inline text-[10px]"/></Link>
              </div>
              {placementLoading ? <div className="mt-5 h-24 animate-pulse rounded-xl bg-[#FFF7FA]"/> : placementData ? <div className="mt-5 flex flex-wrap items-center gap-5">
                <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-[7px] border-[#FCE5ED] text-center" style={{borderTopColor:"#A53860",borderRightColor:placementData.score >= 50 ? "#A53860" : "#FCE5ED"}}><strong className="text-2xl font-black text-[#670D2F]">{placementData.score}</strong><span className="text-[9px] text-gray-500">/ 100</span></div>
                <div className="min-w-[180px] flex-1">
                  <div className="mb-3 flex items-center gap-2"><span className="rounded-full bg-[#FFF0F5] px-2.5 py-1 text-[10px] font-bold text-[#670D2F]">{placementData.level}</span><span className="text-[10px] text-gray-400">Updated {placementData.generatedAt ? new Date(placementData.generatedAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : "recently"}</span></div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {Object.entries(placementData.components || {}).map(([key, item]) => <div key={key} className="rounded-xl bg-[#FFF7FA] p-2.5"><p className="truncate text-[10px] capitalize text-gray-500">{key}</p><strong className="text-lg text-[#3A0519]">{item.score}<span className="text-[10px] font-medium text-gray-400">/100</span></strong></div>)}
                  </div>
                </div>
              </div> : <div className="mt-5 rounded-xl bg-[#FFF7FA] p-4 text-xs text-gray-600">Your placement overview is temporarily unavailable. <Link to="/placement-readiness" className="font-bold text-[#670D2F] underline">Open readiness report</Link>.</div>}
            </div>
            <div className="rounded-[20px] border border-[#F1D5E0] bg-white p-5 shadow-[0_4px_18px_rgba(58,5,25,0.035)]">
              <div className="flex items-center justify-between gap-2"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A53860]">Company preparation</p><h2 className="mt-1 text-base font-extrabold text-[#3A0519]">Target company plans</h2></div><FaBriefcase className="text-[#A53860]"/></div>
              {placementLoading ? <div className="mt-4 h-20 animate-pulse rounded-xl bg-[#FFF7FA]"/> : placementData?.companyPreparation?.plans?.length ? <div className="mt-4 space-y-3">
                {placementData.companyPreparation.plans.slice(0,3).map((plan) => <Link key={plan.id} to={plan.companyId ? `/companies/${plan.companyId}/prepare` : "/companies"} className="block rounded-xl border border-[#F7E8EE] p-3 transition hover:bg-[#FFF7FA]"><div className="flex items-center justify-between gap-2"><strong className="truncate text-xs text-[#3A0519]">{plan.company}</strong><span className="shrink-0 text-[10px] font-bold text-[#670D2F]">{plan.completedTasks}/{plan.totalTasks}</span></div><p className="mt-1 text-[10px] text-gray-500">{plan.role || "Role not specified"} · {plan.pendingTasks} tasks remaining</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#FCE5ED]"><div className="h-full rounded-full bg-[#A53860]" style={{width:`${plan.totalTasks ? plan.completedTasks / plan.totalTasks * 100 : 0}%`}}/></div></Link>)}
                <p className="text-[10px] text-gray-500">{placementData.companyPreparation.totalPlans} plan(s) · {placementData.companyPreparation.completedTasks}/{placementData.companyPreparation.totalTasks} tasks completed</p>
              </div> : <div className="mt-4 rounded-xl bg-[#FFF7FA] p-4"><p className="text-xs text-gray-600">No company-specific plan yet.</p><Link to="/companies" className="mt-2 inline-block text-xs font-bold text-[#670D2F] hover:underline">Explore companies →</Link></div>}
            </div>
          </section>

          {placementData?.missions?.length > 0 && <section className="rounded-[20px] border border-[#F1D5E0] bg-white p-5 shadow-[0_4px_18px_rgba(58,5,25,0.035)] sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A53860]">Keep momentum</p><h2 className="mt-1 text-lg font-extrabold text-[#3A0519]">Today's placement missions</h2></div><Link to="/placement-readiness" className="text-xs font-bold text-[#670D2F] hover:underline">Manage missions →</Link></div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{placementData.missions.slice(0,3).map((mission) => <div key={mission.id} className="rounded-xl bg-[#FFF7FA] p-4"><div className="flex items-center justify-between gap-2"><span className="text-[10px] font-bold uppercase tracking-wide text-[#A53860]">{mission.priority} priority</span>{mission.status === "completed" && <span className="text-[10px] font-bold text-emerald-700">Completed</span>}</div><h3 className="mt-2 text-sm font-extrabold text-[#3A0519]">{mission.title}</h3><p className="mt-1 min-h-10 text-xs leading-5 text-gray-500">{mission.detail}</p><Link to={mission.href || "/placement-readiness"} className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#670D2F] hover:underline">{mission.action || "Open mission"} <FaArrowRight className="text-[10px]"/></Link></div>)}</div>
          </section>}

          <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
            <div className="rounded-[20px] border border-[#F1D5E0] bg-white p-5 shadow-[0_4px_18px_rgba(58,5,25,0.035)] sm:p-6">
              <div className="mb-5 flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A53860]">Stay consistent</p><h2 className="mt-1 text-lg font-extrabold text-[#3A0519]">Preparation progress</h2></div><FaChartLine className="text-lg text-[#A53860]" /></div>
              <div className="space-y-4">
                <ProgressItem title="Resume readiness" description={atsScore > 0 ? `ATS score · ${atsScore}/100` : "Upload your resume for analysis"} current={atsScore} total={100} icon={<FaFileAlt />} />
                <ProgressItem title="Interview practice" description={interviewCount > 0 ? `${interviewCount} completed session(s)` : "Complete your first mock interview"} current={interviewCount > 0 ? 1 : 0} total={1} icon={<FaMicrophone />} />
                <ProgressItem title="Study roadmap" description={studyPlanExists ? studyPlanTopic || "Personal plan created" : "Create a learning roadmap"} current={studyPlanExists ? 1 : 0} total={1} icon={<FaRoute />} />
              </div>
              <p className="mt-4 border-t border-[#F7E8EE] pt-3 text-[10px] text-gray-400">Progress reflects the activity data currently available in your account.</p>
            </div>

            <div className="rounded-[20px] border border-[#F1D5E0] bg-white p-5 shadow-[0_4px_18px_rgba(58,5,25,0.035)] sm:p-6">
              <div className="mb-4"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A53860]">Jump right in</p><h2 className="mt-1 text-lg font-extrabold text-[#3A0519]">Quick tools</h2></div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <QuickTool to="/applications" icon={<FaBriefcase />} title="Application Tracker" description="Track companies, deadlines and interview stages" />
                <QuickTool to="/placement-readiness" icon={<FaBullseye />} title="Placement Readiness" description="Measure preparation and identify skill gaps" />
                <QuickTool to="/skill-gap" icon={<FaBullseye />} title="Skill Gap Analyzer" description="Compare skills against your target job role" />
                <QuickTool to="/resume-analyzer" icon={<FaFileAlt />} title="Resume Analyzer" description="Check ATS score and get improvements" />
                <QuickTool to="/mock-interview" icon={<FaMicrophone />} title="AI Mock Interview" description="Practice with AI and get feedback" />
                <QuickTool to="/study-planner" icon={<FaCalendarAlt />} title="Study Planner" description="Create a personalized roadmap" />
                <QuickTool to="/coding-practice" icon={<FaCode />} title="CodeLab" description="Run programs in multiple languages" />
              </div>
            </div>
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <div className="rounded-[20px] border border-[#F1D5E0] bg-white p-5 shadow-[0_4px_18px_rgba(58,5,25,0.035)]">
              <div className="mb-3 flex items-center gap-2"><FaClock className="text-[#A53860]" /><h2 className="text-base font-extrabold text-[#3A0519]">Recent activity</h2></div>
              {recentItems.length ? <div className="divide-y divide-[#F7E8EE]">{recentItems.map((item) => <Link key={item.title} to={item.to} className="flex items-center gap-3 py-3 transition hover:bg-[#FFFBFC]"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-[#A53860]">{item.icon}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold text-[#3A0519]">{item.title}</span><span className="mt-0.5 block truncate text-[11px] text-gray-500">{item.detail}</span></span><FaArrowRight className="text-[10px] text-[#A53860]" /></Link>)}</div> : <div className="rounded-xl bg-[#FFFBFC] px-4 py-6 text-center"><p className="text-xs font-semibold text-[#3A0519]">Your activity will appear here</p><p className="mt-1 text-[11px] text-gray-500">Complete an interview, analyze a resume or create a study plan.</p></div>}
            </div>

            <div className="rounded-[20px] border border-[#F1D5E0] bg-white p-5 shadow-[0_4px_18px_rgba(58,5,25,0.035)]">
              <div className="mb-3 flex items-center gap-2"><FaBullseye className="text-[#A53860]" /><h2 className="text-base font-extrabold text-[#3A0519]">Your next steps</h2></div>
              <div className="divide-y divide-[#F7E8EE]">{nextSteps.map((item) => <Link key={item.title} to={item.to} className="flex items-center gap-3 py-3 transition hover:bg-[#FFFBFC]"><span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${item.done ? "border-[#670D2F] bg-[#670D2F] text-white" : "border-[#D9C4CC] bg-white text-transparent"}`}><FaCheck className="text-[10px]" /></span><span className="min-w-0 flex-1"><span className="block text-xs font-bold text-[#3A0519]">{item.title}</span><span className="mt-0.5 block text-[11px] text-gray-500">{item.detail}</span></span><FaArrowRight className="text-[10px] text-[#A53860]" /></Link>)}</div>
            </div>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1D5E0] pt-4 text-[10px] text-gray-400"><span>InterviewPath AI · Your career preparation workspace</span><Link to="/profile" className="font-semibold text-[#670D2F] hover:underline">Manage profile</Link></footer>
        </div>
      </main>
    </div>
  );
}


function ProgressItem({ title, description, current = 0, total = 100, icon }) {
  const safeTotal = Number(total) > 0 ? Number(total) : 100;
  const numericCurrent = Number(current);
  const percentage = Number.isFinite(numericCurrent)
    ? Math.min(100, Math.max(0, (numericCurrent / safeTotal) * 100))
    : 0;

  return (
    <div className="flex items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-sm text-[#A53860]">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className="text-xs font-bold text-[#3A0519]">{title}</span>
          <span className="text-xs font-extrabold tabular-nums text-[#670D2F]">{Math.round(percentage)}%</span>
        </div>
        <p className="mt-0.5 truncate text-[10px] text-gray-500">{description}</p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#FCE5ED]">
          <div
            className="h-full rounded-full bg-[#A53860] transition-[width] duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon, label, value, detail, to }) {
  return (
    <Link to={to} className="group flex min-w-0 items-center gap-3 rounded-2xl border border-[#F1D5E0] bg-white p-4 shadow-[0_3px_14px_rgba(58,5,25,0.03)] transition hover:-translate-y-0.5 hover:border-[#E7B9CB] hover:shadow-md">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-lg text-[#A53860]">{icon}</span>
      <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-semibold text-gray-500">{label}</span><span className="mt-0.5 block truncate text-xl font-extrabold text-[#3A0519]">{value}</span><span className="mt-0.5 block truncate text-[10px] text-gray-500">{detail}</span></span>
      <FaChevronRight className="shrink-0 text-xs text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-[#A53860]" />
    </Link>
  );
}

function QuickTool({ to, icon, title, description }) {
  return (
    <Link to={to} className="group flex min-w-0 items-center gap-3 rounded-xl bg-[#FFF0F5] p-3 transition hover:bg-[#FCE5ED]">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-lg text-[#A53860]">{icon}</span>
      <span className="min-w-0 flex-1"><span className="block truncate text-xs font-extrabold text-[#3A0519]">{title}</span><span className="mt-1 block text-[10px] leading-4 text-gray-600">{description}</span></span>
      <FaArrowRight className="shrink-0 text-xs text-[#670D2F] transition group-hover:translate-x-1" />
    </Link>
  );
}

export default Dashboard;
