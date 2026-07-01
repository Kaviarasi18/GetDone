import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/Usercontext";
import { getSavedJobs, toggleSaveJob } from "../server/Jobserver";
import { HiOutlineLocationMarker, HiOutlineCalendar, HiOutlineClock, HiBookmark } from "react-icons/hi";
import { formatCurrency } from "../lib/currency";

export default function SavedJobs() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    if (!user) return;
    try { setLoading(true); const data = await getSavedJobs(user.id); setJobs(data || []); }
    catch (error) { console.error("Error fetching saved jobs:", error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchJobs(); }, [user]);

  const handleUnsave = async (e, jobId) => {
    e.stopPropagation();
    if (!user) return;
    try { await toggleSaveJob(user.id, jobId); setJobs((prev) => prev.filter((j) => j.id !== jobId)); }
    catch (err) { console.error("Error unsaving job:", err); }
  };

  if (loading) return <div className="flex-1 flex items-center justify-center p-8"><div className="text-slate-400 font-medium animate-pulse">Loading saved jobs...</div></div>;

  return (
    <div className="flex-1 flex flex-col overflow-hidden p-4 md:p-6 min-h-0">
      <div className="glass rounded-2xl p-5 md:p-6 border border-white/10 shrink-0 mb-6">
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric/20 to-neon/20 flex items-center justify-center border border-white/10">
            <HiBookmark className="w-5 h-5 text-electric" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-white leading-tight">Saved Jobs</h1>
            <p className="text-slate-400 text-xs md:text-sm mt-0.5">Access your bookmarked opportunities ({jobs.length} total)</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center px-4 glass rounded-2xl border border-white/10">
            <div className="w-14 h-14 rounded-2xl glass flex items-center justify-center mb-4 border border-white/10">
              <HiBookmark className="w-6 h-6 text-slate-500" />
            </div>
            <p className="text-slate-300 text-lg font-semibold">No saved jobs yet</p>
            <p className="text-slate-500 text-sm mt-1 max-w-sm">Jobs you bookmark in the search page will appear here for easy access.</p>
            <button onClick={() => navigate("/job-find")} className="mt-5 btn-primary !py-2.5 text-sm cursor-pointer">Browse Jobs</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map((job) => (
              <div key={job.id} className="glass rounded-2xl p-5 border border-white/10 hover:border-electric/30 transition-all duration-200 flex flex-col h-full justify-between group">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric/20 to-neon/20 border border-white/10 flex items-center justify-center font-bold text-base text-electric shrink-0">
                        {job.company ? job.company.charAt(0).toUpperCase() : "E"}
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base font-bold text-white leading-tight truncate group-hover:text-electric transition-colors">{job.title}</h2>
                        <p className="text-xs text-slate-400 mt-0.5 truncate">{job.company || "Employer"}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-3 flex flex-col items-end">
                      {job.paymentmodel === "bid" || job.paymentmodel?.toLowerCase().includes("bid") ? (
                        <span className="text-xs font-bold text-neon bg-neon/10 border border-neon/20 px-2 py-0.5 rounded-lg">Open Bids</span>
                      ) : (
                        <><span className="text-base font-bold text-white">{formatCurrency(job.salary)}</span><span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">{job.paymentmodel}</span></>
                      )}
                    </div>
                  </div>
                  <div className="glass-light rounded-xl p-3 space-y-2 text-xs text-slate-400 mb-4 border border-white/5">
                    <div className="flex items-start gap-2.5">
                      <HiOutlineLocationMarker className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                      <span className="truncate leading-snug">{job.location}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <HiOutlineCalendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>Starts: <span className="font-medium text-slate-300">{job.startDate || job.start_date || "—"}</span></span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <HiOutlineClock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="truncate">{job.time || "Flexible"} {job.duration ? `(${job.duration})` : ""}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => navigate(`/job-find/${job.id}`)} className="flex-1 btn-primary !py-2 text-xs cursor-pointer">View Details</button>
                  <button onClick={(e) => handleUnsave(e, job.id)} className="px-2.5 border border-red-500/20 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20 transition-colors flex items-center justify-center cursor-pointer" title="Remove from saved jobs">
                    <HiBookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
