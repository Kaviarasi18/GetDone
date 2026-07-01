import { useState, useEffect } from "react";
import { HiOutlineLocationMarker, HiOutlineCalendar, HiOutlineClock, HiOutlineUsers, HiOutlineBookmark, HiBookmark } from "react-icons/hi";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/Usercontext";
import { toggleSaveJob, getSavedJobIds } from "../server/Jobserver";
import { JobCardsSkeleton } from "./Skeletons";
import { toast } from "react-hot-toast";
import { formatCurrency } from "../lib/currency";

export default function JobCard({ jobs, loading }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [savedJobIds, setSavedJobIds] = useState([]);

  useEffect(() => {
    if (user) {
      getSavedJobIds(user.id).then(setSavedJobIds).catch((err) => console.error("Error getting saved job IDs:", err));
    } else {
      setSavedJobIds([]);
    }
  }, [user]);

  const handleSaveToggle = async (e, jobId) => {
    e.stopPropagation();
    if (!user) { toast.error("Please log in to save jobs!"); return; }
    try {
      const res = await toggleSaveJob(user.id, jobId);
      if (res.status === "saved") { setSavedJobIds((prev) => [...prev, jobId]); toast.success("Job saved successfully!"); }
      else { setSavedJobIds((prev) => prev.filter((id) => id !== jobId)); toast.success("Job removed from saved jobs!"); }
    } catch (err) { console.error("Error toggling save job:", err); toast.error("Failed to save/unsave job."); }
  };

  if (loading) return <JobCardsSkeleton count={6} />;

  if (!jobs || jobs.length === 0) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center gap-3 text-center px-4 py-20">
        <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center text-2xl border border-white/10">
          <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>
        <p className="text-slate-300 text-lg font-semibold">No jobs found</p>
        <p className="text-slate-500 text-sm">Try adjusting your search or clearing the filters.</p>
      </div>
    );
  }

  return (
    <div className="pt-10 pb-24 md:pb-10 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2">Today's Jobs</h1>
        <p className="text-slate-400 text-sm mb-8">{jobs.length} job{jobs.length !== 1 ? "s" : ""} found</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <div key={job.id} className="glass rounded-2xl p-6 border border-white/10 hover:border-electric/30 hover:shadow-xl hover:shadow-electric/5 transition-all duration-300 flex flex-col h-full group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-electric/20 to-neon/20 border border-white/10 flex items-center justify-center font-bold text-lg text-electric shrink-0">
                    {job.company ? job.company.charAt(0).toUpperCase() : "E"}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-white leading-tight truncate group-hover:text-electric transition-colors">
                      {job.title}
                    </h2>
                    <p className="text-sm text-slate-400 mt-1 truncate">{job.company || "Employer"}</p>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-4 flex flex-col items-end">
                  {job.paymentmodel === "bid" || job.paymentmodel?.toLowerCase().includes("bid") ? (
                    <span className="text-sm font-bold text-neon bg-neon/10 border border-neon/20 px-2.5 py-1 rounded-lg">Open Bids</span>
                  ) : (
                    <>
                      <span className="text-lg font-bold text-white">{formatCurrency(job.salary)}</span>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">{job.paymentmodel}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 mb-5">
                <span className="px-2.5 py-1 text-[11px] font-semibold text-neon bg-neon/10 border border-neon/20 rounded-lg">Urgent Hiring</span>
              </div>

              <div className="glass-light rounded-xl p-4 space-y-2.5 text-sm text-slate-400 mb-6 flex-1 border border-white/5">
                <div className="flex items-start gap-3">
                  <HiOutlineLocationMarker className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                  <span className="truncate leading-snug">{job.location}</span>
                </div>
                <div className="flex items-center gap-3">
                  <HiOutlineCalendar className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>Starts: <span className="font-medium text-slate-300">{job.startDate || job.start_date || "—"}</span></span>
                </div>
                <div className="flex items-center gap-3">
                  <HiOutlineClock className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>{job.time || "Flexible"} <span className="text-slate-500">{job.duration ? `(${job.duration})` : ""}</span></span>
                </div>
                <div className="flex items-center gap-3">
                  <HiOutlineUsers className="w-4 h-4 text-slate-500 shrink-0" />
                  <span><span className="font-medium text-slate-300">{job.workersNeeded || job.workers_needed || "1"}</span> Workers needed</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button onClick={() => navigate(`/job-find/${job.id}`)} className="flex-1 btn-primary !py-2.5 text-sm cursor-pointer">
                  View Details
                </button>
                <button
                  onClick={(e) => handleSaveToggle(e, job.id)}
                  className={`px-3 border rounded-xl transition-all flex items-center justify-center cursor-pointer ${savedJobIds.includes(job.id) ? "bg-electric/10 border-electric/30 text-electric" : "border-white/10 text-slate-400 hover:text-white hover:bg-white/5"}`}
                  title={savedJobIds.includes(job.id) ? "Unsave Job" : "Save Job"}
                >
                  {savedJobIds.includes(job.id) ? <HiBookmark className="w-5 h-5 text-electric" /> : <HiOutlineBookmark className="w-5 h-5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
