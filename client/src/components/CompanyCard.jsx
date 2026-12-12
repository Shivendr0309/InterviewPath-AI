import { Link } from "react-router-dom";
import { FaBuilding, FaLayerGroup, FaCode, FaArrowRight } from "react-icons/fa";

const difficultyStyles = {
  Easy: "bg-emerald-50 text-emerald-700 border-emerald-100",
  Medium: "bg-amber-50 text-amber-700 border-amber-100",
  Hard: "bg-rose-50 text-rose-700 border-rose-100",
};

function CompanyCard({ company }) {
  return (
    <Link to={`/companies/${company._id}`} className="group flex h-full flex-col rounded-2xl border border-[#F1D5E0] bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#DDA8BC] hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#F1D5E0] bg-[#FFF7FA]">
            {company.logo ? <img src={company.logo} alt={company.name} className="h-full w-full object-contain p-2" onError={(e) => { e.currentTarget.style.display = "none"; }} /> : <FaBuilding className="text-xl text-[#670D2F]" />}
          </div>
          <div className="min-w-0"><h3 className="truncate font-bold text-[#3A0519] group-hover:text-[#A53860]">{company.name}</h3><p className="mt-1 truncate text-xs text-gray-500">{company.industry || "Industry not specified"}</p></div>
        </div>
        <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-bold ${difficultyStyles[company.difficulty] || "border-gray-200 bg-gray-50 text-gray-600"}`}>{company.difficulty || "N/A"}</span>
      </div>
      <p className="mt-4 min-h-[42px] flex-1 text-sm leading-6 text-gray-600 line-clamp-2">{company.description || company.overview || "Explore interview preparation details for this company."}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-[#FFF7FA] p-3"><div className="flex items-center gap-2 text-[#670D2F]"><FaLayerGroup className="text-xs" /><span className="text-lg font-bold">{company.interviewRounds?.length || 0}</span></div><p className="mt-1 text-[11px] text-gray-500">Interview rounds</p></div>
        <div className="rounded-xl bg-[#FFF7FA] p-3"><div className="flex items-center gap-2 text-[#670D2F]"><FaCode className="text-xs" /><span className="text-lg font-bold">{company.codingQuestionsCount ?? 0}</span></div><p className="mt-1 text-[11px] text-gray-500">Coding questions</p></div>
      </div>
      <div className="mt-4 border-t border-[#F1D5E0] pt-4"><p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">Popular roles</p><div className="mt-2 flex flex-wrap gap-1.5">{(company.popularRoles || []).slice(0, 3).length ? company.popularRoles.slice(0, 3).map((role) => <span key={role} className="rounded-full bg-[#FCEAF1] px-2.5 py-1 text-[11px] font-medium text-[#670D2F]">{role}</span>) : <span className="text-xs text-gray-400">Roles not listed</span>}</div></div>
      <div className="mt-5 flex items-center justify-between text-sm font-semibold text-[#670D2F]"><span>Explore company</span><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FCEAF1] transition group-hover:bg-[#670D2F] group-hover:text-white"><FaArrowRight className="text-xs" /></span></div>
    </Link>
  );
}

export default CompanyCard;
