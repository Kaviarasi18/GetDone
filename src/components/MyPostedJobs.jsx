import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/Usercontext";
import { getOrCreateConversation } from "../server/Chatserver";
import { getRatingsSummaryForWorkers } from "../server/Jobserver";
import { transferFundsToWorker, releaseFundsForJob } from "../server/Walletserver";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";
import { CheckCircleIcon, XCircleIcon, ClockIcon, LockClosedIcon, BriefcaseIcon, MapPinIcon, CurrencyRupeeIcon, CalendarDaysIcon, UserGroupIcon, ChatBubbleLeftRightIcon, CheckIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { formatCurrency, formatCurrencyWithUnit } from "../lib/currency";
import RatingForm from "./RatingForm";

export default function MyPostedJobs() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [closingJobId, setClosingJobId] = useState(null);
  const [releasingPaymentAppId, setReleasingPaymentAppId] = useState(null);

  const fetchPostedJobs = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const { data: jobsData } = await supabase.from("jobs").select("*").eq("user_id", user.id).order("createdat", { ascending: false });
      const updatedJobs = await Promise.all((jobsData || []).map(async (job) => {
        const { count } = await supabase.from("applications").select("*", { count: "exact", head: true }).eq("job_id", job.id);
        return { ...job, applicantsCount: count || 0 };
      }));
      setJobs(updatedJobs);
    } catch (err) { console.error("Error fetching posted jobs:", err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPostedJobs(); }, [user]);

  const handleViewApplicants = async (job) => {
    setSelectedJob(job);
    setLoadingApplicants(true);
    try {
      const { data } = await supabase.from("applications").select(`*, profiles:user_id(id, full_name, rating)`).eq("job_id", job.id).order("created_at", { ascending: false });
      const workerIds = (data || []).map((d) => d.user_id).filter(Boolean);
      let summaries = {};
      try { summaries = await getRatingsSummaryForWorkers(workerIds); } catch (err) { console.warn("Failed to fetch rating summaries:", err); }
      const enriched = (data || []).map((app) => ({ ...app, profiles: { ...(app.profiles || {}), rating: summaries[app.user_id]?.avg || null, reviews_count: summaries[app.user_id]?.count || 0 } }));
      setApplicants(enriched);
    } catch (err) { console.error("Error fetching applicants:", err); }
    finally { setLoadingApplicants(false); }
  };

  const triggerNotification = async (workerId, title, messageText, type, referenceId) => {
    try { await supabase.from("notifications").insert([{ user_id: workerId, title, message: messageText, type, reference_id: referenceId, is_read: false }]); }
    catch (err) { console.error("Error inserting notification:", err); }
  };

  const handleAccept = async (appId, workerId) => {
    try {
      await supabase.from("applications").update({ status: "selected" }).eq("id", appId);
      setApplicants((prev) => prev.map((app) => (app.id === appId ? { ...app, status: "selected" } : app)));
      await triggerNotification(workerId, "Job Application Selected!", `Congratulations! Your application for "${selectedJob.title}" has been accepted.`, "worker_accepted", String(selectedJob.id));
      toast.success("Applicant accepted successfully!");
    } catch (err) { console.error("Error accepting applicant:", err); toast.error("Failed to accept applicant."); }
  };

  const handleReject = async (appId, workerId) => {
    try {
      await supabase.from("applications").update({ status: "rejected" }).eq("id", appId);
      setApplicants((prev) => prev.map((app) => (app.id === appId ? { ...app, status: "rejected" } : app)));
      await triggerNotification(workerId, "Job Application Update", `Your application for "${selectedJob.title}" was not selected.`, "worker_rejected", String(selectedJob.id));
      toast.success("Applicant rejected.");
    } catch (err) { console.error("Error rejecting applicant:", err); toast.error("Failed to reject applicant."); }
  };

  const handleMessage = async (worker) => {
    if (!selectedJob || !user?.id || !worker?.id) return;
    try {
      const conversation = await getOrCreateConversation(selectedJob.id, worker.id, user.id);
      if (conversation?.id) navigate(`/account/chat/${conversation.id}`);
      else toast.error("Failed to start conversation.");
    } catch (err) { console.error("Error starting chat:", err); toast.error(err.message); }
  };

  const handleReleasePayment = async (job) => {
    if (!job.wallet_reserved) {
      toast.error("No funds were reserved for this job.");
      return;
    }
    const confirmed = window.confirm(`Release payment for "${job.title}"? This will transfer funds to the selected worker(s).`);
    if (!confirmed) return;

    setReleasingPaymentAppId(job.id);
    try {
      await transferFundsToWorker(job.id);
      toast.success("Payment released successfully!");
      // Option: Refresh jobs or set a local state to show 'paid'
      fetchPostedJobs();
    } catch (err) {
      console.error("Error releasing payment:", err);
      toast.error(err.message || "Failed to release payment.");
    } finally {
      setReleasingPaymentAppId(null);
    }
  };

  const handleCloseJob = async (job) => {
    const confirmed = window.confirm(`Are you sure you want to close "${job.title}"? This cannot be undone.`);
    if (!confirmed) return;
    setClosingJobId(job.id);
    try {
      await supabase.from("jobs").update({ status: "closed" }).eq("id", job.id);

      // Wallet: Transfer funds if selected worker exists, or release if not
      if (job.wallet_reserved) {
        try {
          const { data: selectedApps } = await supabase
            .from("applications")
            .select("user_id")
            .eq("job_id", job.id)
            .eq("status", "selected");

          if (selectedApps && selectedApps.length > 0) {
            await transferFundsToWorker(job.id);
          } else {
            await releaseFundsForJob(job.id);
          }
        } catch (walletErr) {
          console.error("Wallet operation error during job close:", walletErr);
        }
      }

      const { data: apps } = await supabase.from("applications").select("user_id, status").eq("job_id", job.id);
      const notifications = (apps || []).map((app) => ({
        user_id: app.user_id, title: app.status === "selected" ? "Job Completed" : "Job Closed",
        message: app.status === "selected" ? `You were selected for "${job.title}". The employer has closed the job.` : `The job "${job.title}" has been closed. You were not selected.`,
        type: "job_closed", reference_id: String(job.id), is_read: false,
      }));
      if (notifications.length > 0) { await supabase.from("notifications").insert(notifications); }
      setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, status: "closed" } : j)));
      if (selectedJob?.id === job.id) setSelectedJob((prev) => ({ ...prev, status: "closed" }));
      toast.success("Job closed successfully. All applicants have been notified.");
    } catch (err) { console.error("Error closing job:", err); toast.error("Failed to close job."); }
    finally { setClosingJobId(null); }
  };

  if (loading) return <div className="p-10 text-center text-slate-400 font-semibold">Loading Posted Jobs...</div>;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {!selectedJob ? (
        <div className="flex-1 p-4 md:p-6 pb-28 md:pb-6 overflow-y-auto space-y-4 md:space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-electric/20 to-neon/20 flex items-center justify-center border border-white/10"><BriefcaseIcon className="w-5 h-5 text-electric" /></div>
            <div><h1 className="text-xl font-bold text-white">My Posted Jobs</h1><p className="text-xs text-slate-400">Manage your jobs and review applicants.</p></div>
          </div>
          {jobs.length === 0 ? (
            <div className="glass rounded-2xl p-10 text-center text-slate-400 border border-white/10">You haven't posted any jobs yet.</div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {jobs.map((job) => {
                const isClosed = job.status === "closed";
                const isClosing = closingJobId === job.id;
                return (
                  <div key={job.id} className={`glass rounded-2xl p-5 border transition duration-200 flex flex-col md:flex-row md:items-center md:justify-between gap-4 ${isClosed ? "border-white/5 opacity-75" : "border-white/10 hover:border-electric/30"}`}>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-white text-base">{job.title}</h3>
                        {isClosed && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 border border-red-500/20 text-red-400"><LockClosedIcon className="w-3 h-3" />Closed</span>}
                      </div>
                      <p className="text-xs text-slate-500 font-semibold uppercase">{job.company}</p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
                        <span className="flex items-center gap-1"><MapPinIcon className="w-3.5 h-3.5 text-slate-500" />{job.location}</span>
                        <span className="flex items-center gap-1 font-bold text-electric"><CurrencyRupeeIcon className="w-3.5 h-3.5" />{formatCurrencyWithUnit(job.salary, job.paymentmodel)}</span>
                        <span className="flex items-center gap-1"><CalendarDaysIcon className="w-3.5 h-3.5 text-slate-500" />{new Date(job.createdat).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between md:justify-end gap-3 md:gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-white/10">
                      <span className="flex items-center gap-1.5 glass border border-white/10 text-slate-300 px-3 py-1.5 rounded-full text-[10px] md:text-xs font-semibold w-fit">
                        <UserGroupIcon className="w-3.5 h-3.5 md:w-4 md:h-4 text-slate-500" />{job.applicantsCount} Applicants
                      </span>
                      <div className="flex gap-2 w-full md:w-auto mt-1 md:mt-0">
                        <button onClick={() => handleViewApplicants(job)} className="flex-1 md:flex-none flex justify-center items-center btn-primary !py-2 text-[10px] md:text-xs cursor-pointer">View Applicants</button>
                        {!isClosed && <button onClick={() => handleCloseJob(job)} disabled={isClosing} className="flex-1 md:flex-none flex items-center justify-center gap-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-bold text-[10px] md:text-xs px-3 md:px-3.5 py-2 md:py-2.5 rounded-xl border border-red-500/20 transition disabled:opacity-50 cursor-pointer"><LockClosedIcon className="w-3 md:w-3.5 h-3 md:h-3.5" />{isClosing ? "Closing..." : "Close Job"}</button>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <div className="p-4 border-b border-white/10 shrink-0 flex items-center justify-between">
            <button onClick={() => { setSelectedJob(null); setApplicants([]); fetchPostedJobs(); }} className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1.5 cursor-pointer">&larr; Back to Jobs</button>
            <div className="text-right"><h2 className="text-sm font-bold text-white truncate max-w-[250px]">{selectedJob.title}</h2><span className="text-[10px] text-slate-500 font-medium">Applicants Pool</span></div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-28 md:pb-6 space-y-4">
            {loadingApplicants ? (
              <div className="flex justify-center items-center py-20"><div className="w-6 h-6 border-2 border-electric border-t-transparent rounded-full animate-spin"></div></div>
            ) : applicants.length === 0 ? (
              <div className="glass rounded-2xl p-10 text-center text-slate-400 border border-white/10">No applicants for this job yet.</div>
            ) : (
              applicants.map((app) => {
                const profile = app.profiles || {};
                const isSelected = app.status === "selected";
                const isRejected = app.status === "rejected";
                const isPending = app.status === "pending";
                return (
                  <div key={app.id} className="glass rounded-2xl p-5 border border-white/10 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-electric/20 to-neon/20 text-electric font-bold flex items-center justify-center shrink-0 border border-white/10">
                          {profile.avatar_url ? <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full rounded-full object-cover" /> : profile.full_name?.charAt(0).toUpperCase() || "?"}
                        </div>
                        <div>
                          <Link to={`/worker-profile/${profile.id}`} className="font-bold text-white text-sm hover:text-electric transition">{profile.full_name || "Anonymous Worker"}</Link>
                          <p className="text-[10px] text-slate-500 mt-0.5">{profile.rating ? <><strong className="text-white">{profile.rating}</strong><span className="text-slate-500"> ⭐ &middot; {profile.reviews_count || 0} reviews</span></> : "—"}</p>
                        </div>
                      </div>
                      <div>
                        {isSelected && <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"><CheckCircleIcon className="w-3.5 h-3.5" /> Selected</span>}
                        {isRejected && <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-500/10 border border-red-500/20 text-red-400"><XCircleIcon className="w-3.5 h-3.5" /> Rejected</span>}
                        {isPending && <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 border border-amber-500/20 text-amber-400"><ClockIcon className="w-3.5 h-3.5" /> Pending Review</span>}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-xs glass-light rounded-xl p-3 border border-white/5">
                      <div className="space-y-1"><span className="font-bold uppercase tracking-wider text-slate-500 block text-[9px]">Proposed Bid</span><span className="font-bold text-white text-sm">{formatCurrencyWithUnit(app.bid_amount, "day")}</span></div>
                      <div className="space-y-1"><span className="font-bold uppercase tracking-wider text-slate-500 block text-[9px]">Profession</span><p className="text-slate-300 font-medium truncate">{profile.skills_or_company || "General Labor"}</p></div>
                      <div className="space-y-1"><span className="font-bold uppercase tracking-wider text-slate-500 block text-[9px]">Experience</span><p className="text-slate-300 font-medium truncate">{profile.experience || "Not listed"}</p></div>
                      <div className="space-y-1 col-span-2 border-t border-white/5 pt-2"><span className="font-bold uppercase tracking-wider text-slate-500 block text-[9px]">Address</span><p className="text-slate-300 font-medium truncate">{profile.address || "Chennai, India"}</p></div>
                    </div>
                    {app.proposal && (
                      <div className="space-y-1"><span className="text-[10px] text-slate-500 font-semibold block uppercase">Cover Letter / Proposal</span><p className="text-xs text-slate-400 glass-light border border-white/5 p-3 rounded-xl leading-relaxed whitespace-pre-wrap">{app.proposal}</p></div>
                    )}
                    <div className="grid grid-cols-2 md:flex md:flex-wrap items-center gap-2 pt-3 border-t border-white/10">
                      <button onClick={() => handleMessage(profile)} className="col-span-2 md:col-span-1 flex justify-center items-center gap-1.5 glass border border-white/10 hover:border-electric/30 text-slate-300 font-semibold text-[10px] md:text-xs px-3.5 py-2 rounded-xl transition cursor-pointer">
                        <ChatBubbleLeftRightIcon className="w-4 h-4 text-slate-500" />Message
                      </button>
                      {isPending && selectedJob?.status !== "closed" && (
                        <>
                          <button onClick={() => handleAccept(app.id, app.user_id)} className="flex justify-center items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] md:text-xs px-3.5 py-2 rounded-xl transition cursor-pointer"><CheckIcon className="w-3.5 h-3.5 md:w-4 md:h-4" />Accept</button>
                          <button onClick={() => handleReject(app.id, app.user_id)} className="flex justify-center items-center gap-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-bold text-[10px] md:text-xs px-3.5 py-2 rounded-xl transition cursor-pointer border border-red-500/20"><XMarkIcon className="w-3.5 h-3.5 md:w-4 md:h-4" />Reject</button>
                        </>
                      )}
                      {isSelected && selectedJob?.wallet_reserved && (
                        <button 
                          onClick={() => handleReleasePayment(selectedJob)} 
                          disabled={releasingPaymentAppId === selectedJob.id}
                          className="flex justify-center items-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-bold text-[10px] md:text-xs px-3.5 py-2 rounded-xl transition cursor-pointer border border-emerald-500/20 disabled:opacity-50"
                        >
                          <CurrencyRupeeIcon className="w-3.5 h-3.5 md:w-4 md:h-4" />
                          {releasingPaymentAppId === selectedJob.id ? "Releasing..." : "Release Payment"}
                        </button>
                      )}
                      {isSelected && selectedJob?.status === "closed" && user?.id === selectedJob.user_id && (
                        <div className="col-span-2 w-full">
                          <div className="mt-3 p-4 glass-light border border-white/5 rounded-xl"><h4 className="text-sm font-bold text-white mb-2">Rate this worker</h4>
                            <RatingForm jobId={selectedJob.id} workerId={app.user_id} hirerId={user.id} onSaved={async () => { try { await handleViewApplicants(selectedJob); await fetchPostedJobs(); } catch (err) { console.error(err); } }} />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
