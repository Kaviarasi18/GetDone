import { HiOutlineSearch, HiOutlineLocationMarker, HiOutlineAdjustments } from "react-icons/hi";

const LOCATIONS = ["All", "Chennai", "Coimbatore", "Madurai", "Trichy", "Salem", "Tirunelveli"];

export default function SearchBar({ searchTerm, setSearchTerm, location, setLocation, sortBy, setSortBy }) {
  return (
    <section className="pb-6 border-b border-white/10 md:py-6">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:flex md:flex-row gap-3">
          <div className="col-span-2 md:flex-1 glass rounded-xl px-4 py-3 flex items-center gap-3 order-1 md:order-2 border border-white/10 focus-within:border-electric/30 focus-within:shadow-lg transition-all">
            <HiOutlineSearch className="text-xl text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Search jobs, services, workers..."
              className="w-full outline-none text-slate-300 placeholder-slate-500 text-sm md:text-base bg-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm("")} className="text-slate-400 hover:text-white text-xl leading-none cursor-pointer">&times;</button>
            )}
          </div>

          <div className="col-span-1 md:w-56 lg:w-64 glass rounded-xl px-3 md:px-4 py-3 flex items-center gap-2 order-2 md:order-1 border border-white/10 hover:border-white/20 transition-all">
            <HiOutlineLocationMarker className="text-xl text-electric shrink-0" />
            <select className="w-full outline-none bg-transparent text-slate-300 cursor-pointer text-sm md:text-base truncate pr-2" value={location} onChange={(e) => setLocation(e.target.value)}>
              {LOCATIONS.map((loc) => (
                <option key={loc} value={loc} className="bg-midnight text-white">{loc === "All" ? "All Locations" : loc}</option>
              ))}
            </select>
          </div>

          <div className="col-span-1 md:w-52 lg:w-60 glass rounded-xl px-3 md:px-4 py-3 flex items-center gap-2 order-3 border border-white/10 hover:border-white/20 transition-all">
            <HiOutlineAdjustments className="text-xl text-slate-400 shrink-0" />
            <select className="w-full outline-none bg-transparent text-slate-300 cursor-pointer font-medium text-sm md:text-base truncate pr-2" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="latest" className="bg-midnight text-white">Latest First</option>
              <option value="salary_high" className="bg-midnight text-white">Salary: High &rarr; Low</option>
              <option value="salary_low" className="bg-midnight text-white">Salary: Low &rarr; High</option>
            </select>
          </div>
        </div>

        {(searchTerm || location !== "All" || sortBy !== "latest") && (
          <div className="mt-3 flex items-center gap-2 text-sm text-slate-400 flex-wrap">
            <span>Filters:</span>
            {searchTerm && <span className="bg-electric/10 text-electric border border-electric/20 px-2 py-0.5 rounded-full text-xs">&ldquo;{searchTerm}&rdquo;</span>}
            {location !== "All" && <span className="bg-electric/10 text-electric border border-electric/20 px-2 py-0.5 rounded-full text-xs">{location}</span>}
            {sortBy !== "latest" && (
              <span className="bg-electric/10 text-electric border border-electric/20 px-2 py-0.5 rounded-full text-xs">
                Sort: {sortBy === "salary_high" ? "Salary &darr;" : "Salary &uarr;"}
              </span>
            )}
            <button onClick={() => { setSearchTerm(""); setLocation("All"); setSortBy("latest"); }} className="ml-auto text-neon hover:text-pink-300 font-medium text-xs cursor-pointer">
              Clear all
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
