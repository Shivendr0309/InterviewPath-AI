import { useEffect, useMemo, useState } from "react";
import { FaSearch, FaBuilding, FaChevronLeft, FaChevronRight, FaSlidersH, FaLayerGroup, FaCode, FaBriefcase, FaTimes } from "react-icons/fa";
import DashboardLayout from "../components/DashboardLayout";
import CompanyCard from "../components/CompanyCard";
import { getCompanies } from "../services/companyService";

function CompanyExplorer() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("All");
  const [industry, setIndustry] = useState("All");
  const [role, setRole] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const companiesPerPage = 6;

  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getCompanies();
        setCompanies(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load companies:", err);
        setError("Could not load companies. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, []);

  const industries = useMemo(() => ["All", ...new Set(companies.map((company) => company.industry).filter(Boolean))], [companies]);
  const roles = useMemo(() => ["All", ...new Set(companies.flatMap((company) => company.popularRoles || []))], [companies]);
  const difficulties = ["All", "Easy", "Medium", "Hard"];

  const filtered = useMemo(() => companies.filter((company) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [company.name, company.industry, company.description, ...(company.popularRoles || [])].filter(Boolean).some((value) => value.toLowerCase().includes(query));
    return matchesSearch && (difficulty === "All" || company.difficulty === difficulty) && (industry === "All" || company.industry === industry) && (role === "All" || (company.popularRoles || []).includes(role));
  }), [companies, search, difficulty, industry, role]);

  useEffect(() => setCurrentPage(1), [search, difficulty, industry, role]);

  const totalPages = Math.ceil(filtered.length / companiesPerPage);
  const currentCompanies = filtered.slice((currentPage - 1) * companiesPerPage, currentPage * companiesPerPage);
  const activeFilters = difficulty !== "All" || industry !== "All" || role !== "All" || search.trim() !== "";
  const clearFilters = () => { setSearch(""); setDifficulty("All"); setIndustry("All"); setRole("All"); };

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const totalRounds = companies.reduce((sum, company) => sum + (company.interviewRounds?.length || 0), 0);
  const totalQuestions = companies.reduce((sum, company) => sum + (company.codingQuestionsCount || 0), 0);

  return (
    <DashboardLayout title="Company Explorer" subtitle="Discover company-wise interview patterns and prepare with direction.">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#3A0519] via-[#670D2F] to-[#A53860] p-6 sm:p-8 lg:p-10 text-white mb-7">
        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
        <div className="absolute right-24 -bottom-24 h-56 w-56 rounded-full bg-white/5 blur-2xl" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-white/90"><FaBuilding /> COMPANY INSIGHTS</span>
          <h1 className="mt-5 text-3xl sm:text-4xl font-bold leading-tight">Prepare smarter.<br /><span className="text-[#F7B7CE]">Know your target companies.</span></h1>
          <p className="mt-3 max-w-xl text-sm sm:text-base leading-7 text-white/75">Explore interview rounds, commonly tested topics, popular roles and coding practice for the companies you want to join.</p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm font-medium text-white/90">
            <span className="rounded-xl bg-white/10 px-3 py-2">{companies.length} companies listed</span>
            <span className="rounded-xl bg-white/10 px-3 py-2">Company-wise preparation</span>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
        <Stat icon={<FaBuilding />} label="Companies" value={companies.length} />
        <Stat icon={<FaLayerGroup />} label="Interview rounds" value={totalRounds} />
        <Stat icon={<FaCode />} label="Coding questions" value={totalQuestions} />
      </section>

      <section className="rounded-2xl border border-[#F1D5E0] bg-white p-4 sm:p-5 shadow-sm mb-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 text-[#3A0519] font-bold"><FaSlidersH className="text-[#A53860]" /> Find your company</div>
            <p className="text-xs text-gray-500 mt-1">Search by company, industry or role and narrow down your results.</p>
          </div>
          {activeFilters && <button onClick={clearFilters} className="inline-flex items-center gap-2 text-sm font-semibold text-[#670D2F] hover:text-[#A53860]"><FaTimes /> Clear all filters</button>}
        </div>
        <div className="relative mb-4">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A53860]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search company, industry or role..." className="w-full rounded-xl border border-[#EBC7D6] bg-[#FFF7FA] py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-[#A53860] focus:ring-2 focus:ring-[#A53860]/15" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FilterSelect label="Difficulty" value={difficulty} onChange={setDifficulty} options={difficulties} />
          <FilterSelect label="Industry" value={industry} onChange={setIndustry} options={industries} />
          <FilterSelect label="Popular role" value={role} onChange={setRole} options={roles} />
        </div>
      </section>

      {loading && <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-64 rounded-2xl border border-[#F1D5E0] bg-white animate-pulse" />)}</div>}
      {!loading && error && <div className="rounded-2xl border border-red-200 bg-white p-8 text-center"><p className="font-semibold text-red-600">{error}</p><button onClick={() => window.location.reload()} className="mt-4 rounded-xl bg-[#670D2F] px-5 py-2.5 text-sm font-semibold text-white">Try again</button></div>}
      {!loading && !error && filtered.length === 0 && <div className="rounded-2xl border border-dashed border-[#DDA8BC] bg-white px-5 py-14 text-center"><FaBuilding className="mx-auto text-4xl text-[#DDA8BC]" /><h3 className="mt-4 font-bold text-[#3A0519]">No matching companies</h3><p className="mt-1 text-sm text-gray-500">Try another search or remove a filter.</p>{activeFilters && <button onClick={clearFilters} className="mt-5 rounded-xl bg-[#670D2F] px-5 py-2.5 text-sm font-semibold text-white">Clear filters</button>}</div>}

      {!loading && !error && filtered.length > 0 && <>
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div><h2 className="text-lg font-bold text-[#3A0519]">Explore companies</h2><p className="text-xs text-gray-500 mt-0.5">Showing {(currentPage - 1) * companiesPerPage + 1}–{Math.min(currentPage * companiesPerPage, filtered.length)} of {filtered.length} results</p></div>
          <span className="text-xs font-semibold text-[#670D2F] bg-[#FCEAF1] rounded-full px-3 py-1.5 self-start sm:self-auto">{filtered.length} {filtered.length === 1 ? "company" : "companies"} found</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
          {currentCompanies.map((company) => <CompanyCard key={company._id} company={company} />)}
        </div>
        {totalPages > 1 && <div className="mt-9 flex flex-wrap items-center justify-center gap-2">
          <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} className="h-10 w-10 rounded-xl border border-[#EBC7D6] bg-white flex items-center justify-center text-[#670D2F] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#FFF7FA]"><FaChevronLeft /></button>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => <button key={page} onClick={() => goToPage(page)} className={`h-10 min-w-10 rounded-xl px-3 text-sm font-semibold transition ${currentPage === page ? "bg-[#670D2F] text-white shadow-sm" : "border border-[#EBC7D6] bg-white text-[#670D2F] hover:bg-[#FFF7FA]"}`}>{page}</button>)}
          <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages} className="h-10 w-10 rounded-xl border border-[#EBC7D6] bg-white flex items-center justify-center text-[#670D2F] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#FFF7FA]"><FaChevronRight /></button>
        </div>}
      </>}
    </DashboardLayout>
  );
}

function Stat({ icon, label, value }) {
  return <div className="rounded-2xl border border-[#F1D5E0] bg-white p-4 sm:p-5 flex items-center gap-4 shadow-sm"><div className="h-11 w-11 rounded-xl bg-[#FCEAF1] text-[#670D2F] flex items-center justify-center text-lg">{icon}</div><div><p className="text-2xl font-bold text-[#3A0519] tabular-nums">{value}</p><p className="text-xs text-gray-500">{label}</p></div></div>;
}

function FilterSelect({ label, value, onChange, options }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-gray-500">{label}</span><select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-xl border border-[#EBC7D6] bg-white px-3.5 py-3 text-sm text-[#3A0519] outline-none focus:border-[#A53860] focus:ring-2 focus:ring-[#A53860]/15">{options.map((option) => <option key={option} value={option}>{option === "All" ? "All " + label.toLowerCase() + "s" : option}</option>)}</select></label>;
}

export default CompanyExplorer;
