import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft, FaCode, FaServer, FaLayerGroup, FaChartBar,
  FaBrain, FaRobot, FaCloud, FaShieldAlt, FaSearch,
  FaChevronDown, FaChevronUp, FaBriefcase, FaRoute,
  FaLightbulb, FaRegClock,
} from "react-icons/fa";

const roles = [
  {
    title: "Frontend Developer",
    category: "Development",
    icon: <FaCode />,
    description: "Create accessible, responsive and engaging user interfaces for web applications.",
    skills: ["HTML", "CSS", "JavaScript", "React", "TypeScript", "Git"],
    responsibilities: ["Build reusable UI components and pages", "Connect interfaces to REST APIs", "Optimize accessibility, responsiveness and performance"],
    roadmap: ["HTML, CSS and responsive design", "JavaScript, DOM and asynchronous programming", "React, routing and state management", "APIs, testing and deployment"],
    interview: ["JavaScript fundamentals and closures", "React hooks, rendering and state", "CSS layouts, browser fundamentals and accessibility"],
    level: "Beginner friendly",
  },
  {
    title: "Backend Developer",
    category: "Development",
    icon: <FaServer />,
    description: "Design reliable APIs, business logic, databases and server-side systems.",
    skills: ["Node.js", "Express", "REST APIs", "MongoDB", "SQL", "Authentication"],
    responsibilities: ["Design and maintain API endpoints", "Model data and optimize database queries", "Implement authentication, validation and error handling"],
    roadmap: ["Programming fundamentals and HTTP", "Node.js and Express", "SQL/NoSQL data modelling", "Authentication, testing and deployment"],
    interview: ["REST principles and HTTP status codes", "Database indexing and query design", "JWT, middleware and asynchronous Node.js"],
    level: "Beginner friendly",
  },
  {
    title: "Full Stack Developer",
    category: "Development",
    icon: <FaLayerGroup />,
    description: "Build complete products by connecting polished frontend experiences with robust backend services.",
    skills: ["React", "Node.js", "Express", "MongoDB", "REST APIs", "Git"],
    responsibilities: ["Develop end-to-end application features", "Integrate frontend components with backend APIs", "Work with databases, authentication and deployment"],
    roadmap: ["HTML, CSS and modern JavaScript", "React and frontend architecture", "Node.js, Express and API design", "MongoDB/SQL, authentication and deployment"],
    interview: ["React and JavaScript fundamentals", "API design, authentication and databases", "Project architecture and end-to-end debugging"],
    level: "Broad skill set",
  },
  {
    title: "Data Analyst",
    category: "Data & AI",
    icon: <FaChartBar />,
    description: "Turn raw data into useful insights, reports and business recommendations.",
    skills: ["SQL", "Excel", "Python", "Power BI", "Statistics", "Data Visualization"],
    responsibilities: ["Clean and validate datasets", "Build dashboards and recurring reports", "Explain trends and findings to stakeholders"],
    roadmap: ["Excel and data cleaning", "SQL queries, joins and aggregations", "Statistics and Python with Pandas", "Power BI and portfolio projects"],
    interview: ["SQL joins, grouping and window functions", "Excel formulas and dashboard design", "Statistics, data interpretation and case studies"],
    level: "Beginner friendly",
  },
  {
    title: "Data Scientist",
    category: "Data & AI",
    icon: <FaBrain />,
    description: "Use statistics, programming and machine learning to answer complex questions with data.",
    skills: ["Python", "Pandas", "NumPy", "Statistics", "Machine Learning", "SQL"],
    responsibilities: ["Explore and prepare datasets", "Develop and evaluate predictive models", "Communicate model findings and limitations"],
    roadmap: ["Python, SQL and data wrangling", "Probability, statistics and linear algebra", "Machine learning algorithms and evaluation", "Projects, experimentation and model communication"],
    interview: ["Probability, statistics and hypothesis testing", "Overfitting, model metrics and feature engineering", "Python, SQL and ML case studies"],
    level: "Math intensive",
  },
  {
    title: "AI / ML Engineer",
    category: "Data & AI",
    icon: <FaRobot />,
    description: "Build, evaluate and integrate machine-learning and AI-powered features into products.",
    skills: ["Python", "Machine Learning", "Deep Learning", "PyTorch", "APIs", "MLOps"],
    responsibilities: ["Prepare data and train or adapt models", "Evaluate model quality and reliability", "Integrate models into scalable applications"],
    roadmap: ["Python and core mathematics", "Machine learning foundations", "Deep learning and model evaluation", "Model serving, monitoring and MLOps"],
    interview: ["Supervised vs unsupervised learning", "Neural network and model evaluation concepts", "Practical Python and ML problem solving"],
    level: "Math and coding intensive",
  },
  {
    title: "DevOps Engineer",
    category: "Cloud & DevOps",
    icon: <FaCloud />,
    description: "Automate software delivery and help applications run reliably across environments.",
    skills: ["Linux", "Git", "Docker", "CI/CD", "AWS", "Kubernetes"],
    responsibilities: ["Automate build, test and deployment pipelines", "Manage cloud infrastructure and containers", "Monitor reliability, performance and incidents"],
    roadmap: ["Linux, networking and Git", "Scripting and CI/CD pipelines", "Docker and cloud fundamentals", "Kubernetes, monitoring and infrastructure as code"],
    interview: ["Linux commands, processes and networking", "Docker images, containers and orchestration", "CI/CD workflows and cloud fundamentals"],
    level: "Infrastructure focused",
  },
  {
    title: "Cyber Security Engineer",
    category: "Cybersecurity",
    icon: <FaShieldAlt />,
    description: "Identify vulnerabilities and strengthen the security of applications, systems and networks.",
    skills: ["Networking", "Linux", "Web Security", "Python", "SIEM", "Security Fundamentals"],
    responsibilities: ["Assess systems for security weaknesses", "Monitor and investigate security events", "Recommend and implement defensive controls"],
    roadmap: ["Networking, operating systems and Linux", "Security principles and threat modelling", "Web and application security fundamentals", "Defensive tools, labs and incident response"],
    interview: ["Networking and common security concepts", "OWASP Top 10 and secure development", "Log analysis and incident response scenarios"],
    level: "Security focused",
  },
];

const categories = ["All roles", "Development", "Data & AI", "Cloud & DevOps", "Cybersecurity"];

function RoleExplorer() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All roles");
  const [expandedRole, setExpandedRole] = useState(null);

  const filteredRoles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return roles.filter((role) => {
      const matchesCategory = category === "All roles" || role.category === category;
      const searchable = [role.title, role.description, role.category, ...role.skills].join(" ").toLowerCase();
      return matchesCategory && (!query || searchable.includes(query));
    });
  }, [search, category]);

  const toggleRole = (title) => {
    setExpandedRole((current) => current === title ? null : title);
  };

  return (
    <div className="min-h-screen bg-[#FFFBFC]">
      <header className="bg-white border-b border-[#F1D5E0] px-4 sm:px-6 lg:px-10 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 shrink-0 rounded-xl border border-[#F1D5E0] flex items-center justify-center text-gray-600 hover:bg-[#FFF7FA] hover:text-[#670D2F] transition"
            title="Go back"
            aria-label="Go back"
          >
            <FaArrowLeft />
          </button>
          <div>
            <p className="text-xs sm:text-sm text-gray-500">Career preparation</p>
            <h1 className="text-xl sm:text-2xl font-bold text-[#3A0519]">Role Explorer</h1>
          </div>
          <span className="ml-auto hidden sm:inline-flex items-center gap-2 rounded-full bg-[#FFF7FA] border border-[#F1D5E0] px-4 py-2 text-xs font-semibold text-[#670D2F]">
            <FaBriefcase /> Explore career paths
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-7 sm:py-10">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#3A0519] via-[#670D2F] to-[#A53860] p-6 sm:p-9 lg:p-11 text-white shadow-lg">
          <div className="absolute -right-12 -top-20 w-64 h-64 rounded-full border-[35px] border-white/5" />
          <div className="relative max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-pink-100">
              <FaLightbulb /> CAREER DISCOVERY
            </span>
            <h2 className="mt-5 text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">Find your next tech role.</h2>
            <p className="mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-pink-100">
              Explore career paths, understand the skills employers look for and see what to learn next.
            </p>
            <div className="mt-7 max-w-2xl relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A53860]" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search roles, skills or technologies..."
                aria-label="Search roles and skills"
                className="w-full rounded-xl border border-white/30 bg-white py-3.5 pl-11 pr-4 text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:ring-4 focus:ring-white/20"
              />
            </div>
          </div>
        </section>

        <section className="mt-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A53860]">Browse opportunities</p>
              <h3 className="mt-1 text-xl sm:text-2xl font-bold text-[#3A0519]">Explore by career path</h3>
            </div>
            <p className="text-sm text-gray-500">{filteredRoles.length} {filteredRoles.length === 1 ? "role" : "roles"} found</p>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 mb-5" role="group" aria-label="Filter by career category">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition border ${category === item
                  ? "bg-[#670D2F] border-[#670D2F] text-white shadow-sm"
                  : "bg-white border-[#F1D5E0] text-gray-600 hover:border-[#A53860] hover:text-[#670D2F]"}`}
              >
                {item}
              </button>
            ))}
          </div>

          {filteredRoles.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E7B9CA] bg-white px-6 py-14 text-center">
              <FaSearch className="mx-auto text-3xl text-[#D99AB2]" />
              <h4 className="mt-4 font-bold text-[#3A0519]">No matching roles found</h4>
              <p className="mt-1 text-sm text-gray-500">Try another role name, skill or category.</p>
              <button onClick={() => { setSearch(""); setCategory("All roles"); }} className="mt-4 text-sm font-semibold text-[#670D2F] hover:underline">Clear search and filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-start">
              {filteredRoles.map((role) => {
                const isExpanded = expandedRole === role.title;
                return (
                  <article key={role.title} className={`bg-white rounded-2xl border shadow-sm transition-all overflow-hidden ${isExpanded ? "border-[#A53860] shadow-lg md:col-span-2 xl:col-span-3" : "border-[#F1D5E0] hover:-translate-y-0.5 hover:shadow-md"}`}>
                    <div className="p-5 sm:p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-2xl bg-[#FFF1F6] text-[#670D2F] flex items-center justify-center text-2xl">
                          {role.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wide text-[#A53860]">{role.category}</span>
                            <span className="rounded-full bg-[#FFF7FA] px-2.5 py-1 text-[10px] font-semibold text-[#670D2F]">{role.level}</span>
                          </div>
                          <h4 className="mt-1 text-lg font-bold text-[#3A0519]">{role.title}</h4>
                        </div>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-gray-600">{role.description}</p>
                      <div className="mt-4">
                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Key skills</p>
                        <div className="flex flex-wrap gap-2">
                          {role.skills.slice(0, 5).map((skill) => (
                            <span key={skill} className="rounded-lg bg-[#FFF7FA] border border-[#F8E3EB] px-2.5 py-1 text-xs font-medium text-[#670D2F]">{skill}</span>
                          ))}
                          {role.skills.length > 5 && <span className="rounded-lg bg-gray-50 px-2.5 py-1 text-xs text-gray-500">+{role.skills.length - 5} more</span>}
                        </div>
                      </div>
                      <button
                        onClick={() => toggleRole(role.title)}
                        aria-expanded={isExpanded}
                        className="mt-5 w-full flex items-center justify-center gap-2 rounded-xl border border-[#670D2F] px-4 py-3 text-sm font-semibold text-[#670D2F] hover:bg-[#670D2F] hover:text-white transition"
                      >
                        {isExpanded ? "Hide role details" : "Explore role details"}
                        {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-[#F1D5E0] bg-[#FFFBFC] p-5 sm:p-7">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div>
                            <h5 className="flex items-center gap-2 font-bold text-[#3A0519]"><FaBriefcase className="text-[#A53860]" /> What you'll do</h5>
                            <ul className="mt-3 space-y-2">
                              {role.responsibilities.map((item) => <li key={item} className="flex gap-2 text-sm leading-relaxed text-gray-600"><span className="text-[#A53860]">•</span>{item}</li>)}
                            </ul>
                          </div>
                          <div>
                            <h5 className="flex items-center gap-2 font-bold text-[#3A0519]"><FaRoute className="text-[#A53860]" /> Learning roadmap</h5>
                            <ol className="mt-3 space-y-2">
                              {role.roadmap.map((item, index) => (
                                <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-gray-600">
                                  <span className="w-6 h-6 shrink-0 rounded-full bg-[#670D2F] text-white flex items-center justify-center text-xs font-bold">{index + 1}</span>{item}
                                </li>
                              ))}
                            </ol>
                          </div>
                          <div>
                            <h5 className="flex items-center gap-2 font-bold text-[#3A0519]"><FaLightbulb className="text-[#A53860]" /> Interview focus</h5>
                            <ul className="mt-3 space-y-2">
                              {role.interview.map((item) => <li key={item} className="flex gap-2 text-sm leading-relaxed text-gray-600"><span className="text-[#A53860]">•</span>{item}</li>)}
                            </ul>
                            <div className="mt-5 rounded-xl border border-[#F1D5E0] bg-white p-4">
                              <p className="flex items-center gap-2 text-xs font-semibold text-[#A53860]"><FaRegClock /> NEXT STEP</p>
                              <p className="mt-1 text-sm text-gray-600">Build a structured study plan for the skills in this role.</p>
                              <button onClick={() => navigate("/study-planner")} className="mt-3 text-sm font-bold text-[#670D2F] hover:underline">Open Study Planner →</button>
                            </div>
                          </div>
                        </div>
                        <div className="mt-6 flex flex-wrap gap-2">
                          {role.skills.map((skill) => <span key={skill} className="rounded-full bg-white border border-[#F1D5E0] px-3 py-1.5 text-xs text-[#670D2F]">{skill}</span>)}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default RoleExplorer;
