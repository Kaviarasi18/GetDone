import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineChatAlt2 } from "react-icons/hi";
import { getApplications } from "../server/Jobserver";
import { useAuth } from "../context/Usercontext";
import { getOrCreateConversation } from "../server/Chatserver";
import { toast } from "react-hot-toast";
import { BriefcaseIcon, ClockIcon, CheckCircleIcon, XCircleIcon, MapPinIcon, CalendarDaysIcon, CurrencyRupeeIcon, BuildingOfficeIcon, ArrowRightIcon } from "@heroicons/react/24/solid";
import { formatCurrency } from "../lib/currency";

function computeStats(applications) {
  return { total: applications.length, pending: applications.filter((a) => a.status === "pending").length, selected: applications.filter((a) => a.status === "selected").length, rejected: applications.filter((a) => a.status === "rejected").length, companies: new Set(applications.map((a) => a.company)).size };
}

const STATUS_CONFIG = {
  pending: { label: "Pending", icon: ClockIcon, chip: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  selected: { label: "Selected", icon: CheckCircleIcon, chip: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  rejected: { label: "Rejected", icon: XCircleIcon, chip: "text-red-400 bg-red-500/10 border-red-500/20" },
};

const FILTER_OPTIONS = [{ key: "all", label: "All" }, { key: "pending", label: "Pending" }, { key: "selected", label: "Selected" }, { key: "rejected", label: "Rejected" }];

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status];
  if (!cfg) return null;
  const Icon = cfg.icon;
  return <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${cfg.chip}`}><Icon className="w-3.5 h-3.5" />{cfg.label}</span>;
}

function ApplicationCard({ application, onViewJob }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { jobTitle, company, status, location, bidAmount, appliedDate, jobId, employerId } = application;

  const handleChat = async () => {
    if (!jobId || !user?.id || !employerId) { toast.error("Missing conversation parameters."); return; }
    if (user.id === employerId) { toast.error("You cannot chat with yourself."); return; }
    try {
      const conversation = await getOrCreateConversation(jobId, user.id, employerId);
      if (!conversation?.id) { toast.error("Failed to access chat conversation."); return; }
      navigate(`/account/chat/${conversation.id}`);
    } catch (err) { console.error("Error in handleChat:", err); toast.error(err.message); }
  };

  return (
    <div className="group glass rounded-2xl p-5 border border-white/10 hover:border-electric/30 transition-all duration-200 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-extrabold text-white leading-tight truncate">{jobTitle}</h3>
          <div className="flex items-center gap-1.5 mt-1">
            <BuildingOfficeIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="text-sm text-slate-400 font-medium truncate">{company}</span>
          </div>
        </div>
        <div className="shrink-0"><StatusBadge status={status} /></div>
      </div>
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-1.5"><MapPinIcon className="w-4 h-4 text-slate-500" /><span className="text-sm text-slate-400">{location}</span></div>
      </div>
      <div className="border-t border-white/10" />
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider mb-0.5">Your Bid</p>
          <div className="flex items-baseline gap-0.5"><CurrencyRupeeIcon className="w-4 h-4 text-electric mb-0.5" /><span className="text-xl font-extrabold text-white">{formatCurrency(bidAmount)}</span><span className="text-xs text-slate-500 ml-0.5">/day</span></div>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500"><CalendarDaysIcon className="w-4 h-4 text-slate-500" /><span className="text-sm">{appliedDate}</span></div>
      </div>
      <div className="flex items-center justify-between gap-3 pt-1">
        <button onClick={() => onViewJob(jobId)} className="flex items-center gap-2 btn-primary !py-2.5 text-sm cursor-pointer">View Job <ArrowRightIcon className="w-4 h-4" /></button>
        <button onClick={handleChat} className="group flex items-center gap-2 px-4 py-2 rounded-xl glass border border-white/10 text-slate-300 hover:border-electric/30 hover:text-electric transition-all cursor-pointer">
          <HiOutlineChatAlt2 className="text-lg group-hover:scale-110 transition-transform" /><span className="font-semibold text-sm">Message Employer</span>
        </button>
      </div>
    </div>
  );
}

function EmptyState({ isFiltered, onFindJobs }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      <div className="w-20 h-20 rounded-2xl glass flex items-center justify-center mb-5 border border-white/10"><BriefcaseIcon className="w-9 h-9 text-slate-500" /></div>
      <h3 className="text-xl font-extrabold text-white mb-2">{isFiltered ? "No matches found" : "No Applications Yet"}</h3>
      <p className="text-slate-400 text-sm max-w-xs leading-relaxed mb-7">{isFiltered ? "Try selecting a different filter to see your applications." : "Start applying to gigs and all your applications will be tracked here."}</p>
      {!isFiltered && <button onClick={onFindJobs} className="flex items-center gap-2 btn-primary !py-3 text-sm cursor-pointer"><BriefcaseIcon className="w-4 h-4" />Find Jobs</button>}
    </div>
  );
}

export default function MyApplications() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState("all");
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (user?.id) fetchApplications(user.id); }, [user]);

  async function fetchApplications(PROFILE_ID) {
    try {
      const data = await getApplications(PROFILE_ID);
      const formattedApplications = data.map((item) => ({
        id: item.id, jobTitle: item.jobs?.title || "No Title", company: item.jobs?.company || "No Company", rating: 0, location: item.jobs?.location || "Remote", status: item.status, bidAmount: item.bid_amount || 0,
        employerId: item.jobs?.user_id, appliedDate: new Date(item.created_at).toLocaleDateString(), jobId: item.job_id,
      }));
      setApplications(formattedApplications);
    } catch (error) { console.error("Error in fetchApplications:", error); }
    finally { setLoading(false); }
  }

  const stats = computeStats(applications);
  const filteredApplications = activeFilter === "all" ? applications : applications.filter((a) => a.status === activeFilter);
  const handleViewJob = (jobId) => navigate(`/job-find/${jobId}`);
  const handleFindJobs = () => navigate("/job-find");

  if (loading) return <div className="p-10 text-center text-slate-400 font-semibold">Loading Applications...</div>;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 pb-28 md:p-6 md:pb-6 space-y-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="glass rounded-3xl p-5 md:p-7 border border-white/10">
            <div className="relative flex items-start gap-3 md:gap-4 mb-4 md:mb-5">
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-gradient-to-br from-electric/20 to-neon/20 flex items-center justify-center border border-white/10">
                <BriefcaseIcon className="w-5 h-5 md:w-6 md:h-6 text-electric" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-extrabold text-white leading-tight">My Applications</h1>
                <p className="text-slate-400 text-xs md:text-sm mt-0.5">Track your job applications and opportunities.</p>
              </div>
            </div>
            <div className="relative flex items-center gap-4 md:gap-6 mb-5 md:mb-6">
              <div><p className="text-2xl md:text-3xl font-extrabold text-white">{stats.total}</p><p className="text-slate-400 text-[10px] md:text-xs font-semibold uppercase tracking-wider mt-0.5">Total Applications</p></div>
              <div className="w-px h-8 md:h-10 bg-white/10" />
              <div><p className="text-2xl md:text-3xl font-extrabold text-white">{stats.companies}</p><p className="text-slate-400 text-[10px] md:text-xs font-semibold uppercase tracking-wider mt-0.5">Companies Applied</p></div>
            </div>
            <div className="relative flex flex-wrap gap-2">
              {[
                { icon: ClockIcon, label: "Pending", count: stats.pending, chip: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
                { icon: CheckCircleIcon, label: "Selected", count: stats.selected, chip: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
                { icon: XCircleIcon, label: "Rejected", count: stats.rejected, chip: "text-red-400 bg-red-500/10 border-red-500/20" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className={`flex items-center gap-1.5 md:gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full border ${item.chip}`}>
                    <Icon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    <span className="text-[10px] md:text-xs font-semibold">{item.label} <span className="ml-1.5 font-extrabold">{item.count}</span></span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {FILTER_OPTIONS.map((option) => {
              const active = activeFilter === option.key;
              return (
                <button key={option.key} onClick={() => setActiveFilter(option.key)} className={`px-4 py-1.5 md:px-5 md:py-2 rounded-full text-xs md:text-sm font-semibold border transition-all duration-200 cursor-pointer ${active ? "bg-electric text-white border-electric" : "glass border-white/10 text-slate-400 hover:border-electric/30 hover:text-electric"}`}>
                  {option.label}
                  {option.key !== "all" && <span className={`ml-1.5 md:ml-2 text-[10px] md:text-xs font-bold px-1.5 py-0.5 rounded-full ${active ? "bg-white/20 text-white" : "bg-white/5 text-slate-500"}`}>{stats[option.key]}</span>}
                </button>
              );
            })}
          </div>

          {filteredApplications.length === 0 ? <EmptyState isFiltered={activeFilter !== "all"} onFindJobs={handleFindJobs} /> : (
            <div className="space-y-4">{filteredApplications.map((app) => <ApplicationCard key={app.id} application={app} onViewJob={handleViewJob} />)}</div>
          )}
        </div>
      </div>
    </div>
  );
}
