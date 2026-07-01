import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import { fetchJob } from "../server/Jobserver";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/Usercontext";
import { toast } from "react-hot-toast";
import {
  HiOutlineLocationMarker, HiOutlineCalendar, HiOutlineClock, HiOutlineUsers,
  HiOutlineBriefcase, HiOutlineShieldCheck, HiOutlineTrendingUp, HiOutlineCash,
  HiOutlineDocumentText, HiOutlineCreditCard, HiOutlineCheckCircle, HiArrowLeft,
} from "react-icons/hi";
import { formatCurrency, formatCurrencyWithUnit, CURRENCY_SYMBOL } from "../lib/currency";

function JobDetailContent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentJob, setCurrentJob] = useState(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [appliedBidAmount, setAppliedBidAmount] = useState(0);
  const [showBidModal, setShowBidModal] = useState(false);
  const [modalBidAmount, setModalBidAmount] = useState(0);
  const [proposalMessage, setProposalMessage] = useState("");
  const [bidSuccess, setBidSuccess] = useState(false);
  const { user } = useAuth();

  useEffect(() => { fetchJobs(); }, [id]);

  async function fetchJobs() {
    try {
      const data = await fetchJob(id);
      setCurrentJob(data);
      setHasApplied(false);
      setBidSuccess(false);
      setAppliedBidAmount(data.salary);
      setModalBidAmount(data.salary);
      setProposalMessage("");
    } catch (error) { console.log(error); }
  }

  useEffect(() => {
    if (!user || !currentJob) return;
    checkExistingApplication();
  }, [user, currentJob]);

  async function checkExistingApplication() {
    try {
      const { data: existing } = await supabase.from("applications").select("*").eq("user_id", user.id).eq("job_id", currentJob.id).maybeSingle();
      if (existing) { setHasApplied(true); setAppliedBidAmount(existing.bid_amount); }
    } catch (err) { console.error("Error checking existing application:", err); }
  }

  const handleOpenBidModal = () => {
    if (isJobOwner) { toast.error("You cannot apply to your own job."); return; }
    setModalBidAmount(Number(appliedBidAmount) || currentJob.salary);
    setShowBidModal(true);
    setBidSuccess(false);
  };

  const isJobOwner = user && currentJob && user.id === currentJob.user_id;

  const handleSubmitBid = async (e) => {
    e.preventDefault();
    if (!user) { toast.error("Please login first"); return; }
    if (isJobOwner) { toast.error("You cannot apply to your own job."); return; }
    const { data: profile, error: profileError } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    if (profileError) { console.error("Profile check failed (tolerant):", profileError); navigate("/complete-profile", { state: { returnTo: `/job-find/${id}` } }); return; }
    if (!profile || !profile.profile_completed) { navigate("/complete-profile", { state: { returnTo: `/job-find/${id}` } }); return; }
    try {
      const { data: existing } = await supabase.from("applications").select("*").eq("user_id", user.id).eq("job_id", currentJob.id).maybeSingle();
      if (existing) { toast.error("Already applied for this job"); return; }
      const { error } = await supabase.from("applications").insert({
        user_id: user.id, job_id: currentJob.id, bid_amount: modalBidAmount, proposal: proposalMessage, status: "pending",
      });
      if (error) { console.log(error); toast.error("Failed to submit bid"); return; }
      setHasApplied(true);
      setAppliedBidAmount(modalBidAmount);
      setBidSuccess(true);
      toast.success("Application submitted successfully!");
    } catch (err) { console.error(err); toast.error("Failed to submit bid"); }
  };

  if (!currentJob) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-slate-400 text-lg font-medium animate-pulse">Loading job details...</div>
        </div>
      </div>
    );
  }

  const bidStats = currentJob.bidStats || {
    totalApplications: currentJob.applied || 0,
    lowestBid: currentJob.salary || 0,
    highestBid: currentJob.salary || 0,
    averageBid: currentJob.salary || 0,
  };

  const dynamicAppliedCount = hasApplied ? currentJob.applied + 1 : currentJob.applied;
  const dynamicTotalBids = hasApplied ? bidStats.totalApplications + 1 : bidStats.totalApplications;

  const dynamicStats = () => {
    if (!hasApplied) return bidStats;
    const lowest = Math.min(bidStats.lowestBid, appliedBidAmount);
    const highest = Math.max(bidStats.highestBid, appliedBidAmount);
    const avg = dynamicTotalBids > 0 ? Math.round((bidStats.averageBid * bidStats.totalApplications + appliedBidAmount) / dynamicTotalBids) : appliedBidAmount;
    return { totalApplications: dynamicTotalBids, lowestBid: lowest, highestBid: highest, averageBid: avg };
  };

  const activeStats = dynamicStats();

  return (
    <div className="min-h-screen flex flex-col pb-40 md:pb-28">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6 w-full flex-grow">
        <button onClick={() => navigate("/job-find")} className="flex items-center gap-2 text-slate-400 hover:text-electric font-semibold mb-6 transition-colors cursor-pointer">
          <HiArrowLeft className="text-lg" />
          <span>Back to Jobs</span>
        </button>

        {isJobOwner && (
          <div className="mb-6 glass border border-amber-500/20 text-amber-300 px-5 py-4 rounded-2xl flex items-center gap-3 shadow-sm">
            <HiOutlineShieldCheck className="text-2xl text-amber-400 shrink-0" />
            <span className="font-semibold">You cannot apply to your own job.</span>
          </div>
        )}

        {hasApplied && (
          <div className="mb-6 glass border border-emerald-500/20 text-emerald-300 px-5 py-4 rounded-2xl flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <HiOutlineCheckCircle className="text-2xl text-emerald-400 shrink-0" />
              <span className="font-bold">Application Sent!</span>
            </div>
            <button onClick={handleOpenBidModal} className="text-sm font-semibold text-electric hover:text-blue-400 glass border border-electric/20 rounded-lg px-3 py-1.5 transition-colors cursor-pointer">
              Edit Bid
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="glass rounded-2xl p-6 border border-white/10">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">{currentJob.title}</h1>
                  <div className="flex items-center gap-3 mt-3 flex-wrap">
                    <span className="font-semibold text-slate-300">{currentJob.company}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-y-2 gap-x-4 mt-5 text-sm text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <HiOutlineLocationMarker className="text-slate-500 text-lg" />
                      <span>{currentJob.location}</span>
                    </div>
                    <div className="hidden md:inline text-slate-600">•</div>
                    <div className="flex items-center gap-1.5">
                      <HiOutlineCalendar className="text-slate-500 text-lg" />
                      <span>Starts: {currentJob.startDate}</span>
                    </div>
                    <div className="hidden md:inline text-slate-600">•</div>
                    <div className="flex items-center gap-1.5">
                      <HiOutlineClock className="text-slate-500 text-lg" />
                      <span>{currentJob.time} ({currentJob.duration})</span>
                    </div>
                  </div>
                </div>
                <div className="md:text-right shrink-0 mt-2 md:mt-0">
                  <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Salary Budget</p>
                  <p className="text-3xl font-extrabold bg-gradient-to-r from-electric to-neon bg-clip-text text-transparent">{formatCurrency(currentJob.salary)}</p>
                  <p className="text-xs text-slate-500">{currentJob.paymentmodel}</p>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-4 md:p-6 border border-white/10">
              <h2 className="text-lg font-bold text-white mb-4">Quick Job Highlights</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                {[
                  { icon: HiOutlineUsers, label: "Workers Needed", value: currentJob.workersNeeded },
                  { icon: HiOutlineDocumentText, label: "Applications", value: `${dynamicAppliedCount} applied` },
                  { icon: HiOutlineBriefcase, label: "Job Type", value: currentJob.jobtype },
                  { icon: HiOutlineShieldCheck, label: "Hiring Status", value: currentJob.status, badge: true },
                ].map((item) => (
                  <div key={item.label} className="glass-light rounded-xl p-3 md:p-4 border border-white/5">
                    <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                      <item.icon className="text-lg md:text-xl text-electric shrink-0" />
                      <span className="text-[10px] md:text-xs font-semibold text-slate-500">{item.label}</span>
                    </div>
                    {item.badge ? (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] md:text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        ● {item.value}
                      </span>
                    ) : (
                      <p className="text-base md:text-lg font-bold text-white">{item.value}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-xl font-bold text-white mb-4">Job Description</h2>
              <p className="text-slate-400 leading-relaxed mb-6">{currentJob.description}</p>
              <h3 className="font-bold text-white mb-3">Key Responsibilities:</h3>
              <ul className="space-y-3">
                {currentJob.responsibilities.map((resp, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-slate-400 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-electric mt-2 shrink-0"></span>
                    <span>{resp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-xl font-bold text-white mb-4">Requirements & Qualifications</h2>
              <ul className="space-y-3">
                {currentJob.requirements.map((req, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-slate-400 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-electric mt-2 shrink-0"></span>
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-xl font-bold text-white mb-2">Location</h2>
              <p className="text-slate-400 text-sm mb-4 flex items-start gap-2">
                <HiOutlineLocationMarker className="text-slate-500 text-lg mt-0.5 shrink-0" />
                <span>{currentJob.fulladdress}</span>
              </p>
              <div className="w-full h-60 rounded-xl overflow-hidden border border-white/10">
                <iframe
                  title="Job Location Map"
                  width="100%"
                  height="100%"
                  className="border-0 w-full h-full"
                  loading="lazy"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(currentJob.fulladdress || currentJob.location)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                ></iframe>
              </div>
              <div className="mt-4 flex justify-start">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentJob.fulladdress || currentJob.location)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric hover:text-blue-400 glass border border-electric/20 px-4 py-2 rounded-xl transition-all cursor-pointer"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2 pb-3 border-b border-white/10">
                <HiOutlineCash className="text-electric text-xl" />
                <span>Payment Details</span>
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-slate-500 font-semibold uppercase tracking-wider block mb-0.5">Salary Rate</label>
                  <p className="text-xl font-bold text-white">{formatCurrencyWithUnit(currentJob.salary, currentJob.paymentmodel)}</p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-semibold uppercase tracking-wider block mb-0.5">Payment Method</label>
                  <p className="text-slate-300 text-sm font-medium flex items-center gap-2">
                    <HiOutlineCreditCard className="text-slate-500 text-lg" />
                    {currentJob.paymentmethod}
                  </p>
                </div>
                <div>
                  <label className="text-xs text-slate-500 font-semibold uppercase tracking-wider block mb-0.5">Release Terms</label>
                  <p className="text-slate-400 text-xs leading-relaxed glass-light rounded-xl p-3 mt-1 border border-white/5">
                    {currentJob.paymentreleaseinfo}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-lg font-bold text-white mb-4 pb-3 border-b border-white/10">Employer Profile</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="font-extrabold text-white text-base">{currentJob.company}</h3>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="text-xs text-slate-500">Verified Partner</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="glass-light rounded-xl p-3 border border-white/5">
                    <span className="text-xs text-slate-500 block mb-0.5">Jobs Posted</span>
                    <span className="text-sm font-bold text-white">{currentJob.employerjobsposted}</span>
                  </div>
                  <div className="glass-light rounded-xl p-3 border border-white/5">
                    <span className="text-xs text-slate-500 block mb-0.5">Completion Rate</span>
                    <span className="text-sm font-bold text-emerald-400">{currentJob.employercompletionrate}</span>
                  </div>
                </div>
              </div>
            </div>

            {currentJob.paymentmodel !== "bid" ? (
              <div className="glass rounded-2xl p-6 border border-white/10">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2 pb-3 border-b border-white/10">
                  <HiOutlineShieldCheck className="text-emerald-400 text-xl" />
                  <span>GetDone Guarantee</span>
                </h2>
                <div className="space-y-4">
                  {[
                    { icon: HiOutlineShieldCheck, color: "emerald", title: "Payment Protection",
                      desc: currentJob.paymentmodel === "fixed"
                        ? `The fixed budget of ${formatCurrency(currentJob.salary)} is fully verified. Payment is released safely upon task completion.`
                        : `The set rate of ${formatCurrencyWithUnit(currentJob.salary, currentJob.paymentmodel)} is fully verified. Payment is released safely upon task completion.` },
                    { icon: HiOutlineCheckCircle, color: "blue", title: "No Bidding Required",
                      desc: currentJob.paymentmodel === "fixed"
                        ? "This is a fixed-price contract. Simply apply to this job; your rate is automatically locked to the client's budget."
                        : `This is a fixed-rate contract. Simply apply to this job; your rate is automatically locked to ${formatCurrencyWithUnit(currentJob.salary, currentJob.paymentmodel)}.` },
                    { icon: HiOutlineDocumentText, color: "amber", title: "Stand Out Proposal",
                      desc: "Since pricing is fixed, clients choose candidates based on their short proposal message and profile rating." },
                  ].map((item) => (
                    <div key={item.title} className="flex gap-3">
                      <div className={`w-8 h-8 rounded-lg ${item.color === "emerald" ? "bg-emerald-500/10 text-emerald-400" : item.color === "blue" ? "bg-electric/10 text-electric" : "bg-amber-500/10 text-amber-400"} flex items-center justify-center shrink-0 mt-0.5`}>
                        <item.icon className="text-lg" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{item.title}</h4>
                        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="glass-light rounded-xl p-3 border border-white/5 mt-4 text-[11px] text-slate-500 leading-normal">
                  All fixed-rate jobs on GetDone are protected by our secure contracting guidelines. Never accept outside payments.
                </div>
              </div>
            ) : (
              <div className="glass rounded-2xl p-6 border border-white/10">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2 pb-3 border-b border-white/10">
                  <HiOutlineTrendingUp className="text-electric text-xl" />
                  <span>Bid Statistics</span>
                </h2>
                <div className="space-y-3">
                  {[
                    { label: "Total Bidders", value: activeStats.totalApplications },
                    { label: "Lowest Bid", value: formatCurrencyWithUnit(activeStats.lowestBid, currentJob.paymentmodel || "day") },
                    { label: "Average Bid", value: formatCurrencyWithUnit(activeStats.averageBid, currentJob.paymentmodel || "day"), highlight: true },
                    { label: "Highest Bid", value: formatCurrencyWithUnit(activeStats.highestBid, currentJob.paymentmodel || "day") },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">{item.label}</span>
                      <span className={`font-bold ${item.highlight ? "text-electric" : "text-white"}`}>{item.value}</span>
                    </div>
                  ))}
                </div>
                <div className="glass-light rounded-xl p-3 border border-white/5 mt-4 text-[11px] text-slate-500 leading-normal">
                  Bidding statistics represent active bids placed by workers on GetDone for this gig. You can bid higher or lower than the client's budget.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="fixed bottom-16 md:bottom-0 left-0 right-0 z-40 glass-strong border-t border-white/10 py-3 px-4 md:py-4 md:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div>
            <span className="text-slate-500 text-[10px] md:text-xs uppercase tracking-wider font-semibold block">Employer Budget</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl md:text-2xl font-extrabold text-white">{formatCurrency(currentJob.salary)}</span>
              <span className="text-slate-500 text-[10px] md:text-xs">/ {currentJob.paymentmodel}</span>
            </div>
          </div>
          {isJobOwner ? (
            <div className="px-4 py-2.5 md:px-8 md:py-3.5 text-sm rounded-xl font-bold bg-white/5 text-slate-500 cursor-not-allowed shrink-0 select-none border border-white/10">
              Your Job &mdash; Cannot Apply
            </div>
          ) : hasApplied ? (
            <div className="px-4 py-2.5 md:px-8 md:py-3.5 text-sm rounded-xl font-bold bg-white/5 text-slate-500 cursor-not-allowed shrink-0 select-none border border-white/10">
              Applied
            </div>
          ) : (
            <button onClick={handleOpenBidModal} className="btn-primary px-4 py-2.5 md:px-8 md:py-3.5 text-sm cursor-pointer shrink-0">
              {currentJob.paymentmodel === "bid" ? "Place Bid" : "Apply Now"}
            </button>
          )}
        </div>
      </div>

      {showBidModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => { setShowBidModal(false); setBidSuccess(false); }}>
          <div className="glass-strong rounded-3xl max-w-md w-full p-6 border border-white/10" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => { setShowBidModal(false); setBidSuccess(false); }} className="absolute top-4 right-4 text-slate-400 hover:text-white w-8 h-8 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
              ✕
            </button>

            {bidSuccess ? (
              <div className="py-8 text-center flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-3xl mb-4">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                </div>
                <h3 className="text-2xl font-extrabold text-white">Success!</h3>
                <p className="text-slate-400 text-sm mt-2 px-6">Your bid has been successfully submitted to <span className="font-semibold text-white">{currentJob.company}</span>.</p>
                <div className="mt-6 glass-light border border-white/5 px-6 py-3 rounded-2xl">
                  <span className="text-xs text-slate-500 uppercase tracking-wider block">Submitted Bid</span>
                  <span className="text-xl font-bold text-white">{formatCurrencyWithUnit(modalBidAmount, currentJob.paymentmodel)}</span>
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => navigate("/account/application")} className="flex-1 btn-primary !py-2.5 text-sm cursor-pointer">Applications</button>
                  <button onClick={() => navigate("/job-find")} className="flex-1 btn-ghost !py-2.5 text-sm cursor-pointer">Find Jobs</button>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="text-xl font-extrabold text-white mb-2">{currentJob.paymentmodel === "bid" ? "Place Your Bid" : "Apply for Job"}</h3>
                <p className="text-slate-400 text-xs mb-6">
                  {currentJob.paymentmodel === "bid"
                    ? "Submit your rate proposal. You can match the budget, or bid competitive rates."
                    : `Apply with the client's set rate of ${formatCurrencyWithUnit(currentJob.salary, currentJob.paymentmodel)}.`}
                </p>

                <div className="space-y-5">
                  <div>
                    <label className="text-xs text-slate-400 font-bold block mb-2">
                      {currentJob.paymentmodel === "hour"
                        ? `Your Hourly Rate (${CURRENCY_SYMBOL})`
                        : currentJob.paymentmodel === "day"
                        ? `Your Daily Rate (${CURRENCY_SYMBOL})`
                        : currentJob.paymentmodel === "fixed"
                        ? `Your Fixed Rate (${CURRENCY_SYMBOL})`
                        : `Your Bid Rate (${CURRENCY_SYMBOL})`}
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-500">{CURRENCY_SYMBOL}</span>
                      <input
                        type="number" required min="100"
                        readOnly={currentJob.paymentmodel === "fixed" || currentJob.paymentmodel === "day" || currentJob.paymentmodel === "hour"}
                        value={String(modalBidAmount)}
                        onChange={(e) => setModalBidAmount(Number(e.target.value))}
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-8 pr-4 font-bold text-white text-lg focus:outline-none focus:border-electric/50 focus:bg-white/10 focus:ring-1 focus:ring-electric/30 transition-all"
                      />
                    </div>
                    <div className="flex justify-between mt-2 text-[11px] text-slate-500">
                      <span>Job Budget: {formatCurrency(currentJob.salary)}</span>
                      <span className="cursor-pointer text-electric hover:underline" onClick={() => setModalBidAmount(currentJob.salary)}>Match Budget</span>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 font-bold block mb-2">Add a Short Proposal (Optional)</label>
                    <textarea
                      rows="3"
                      value={proposalMessage}
                      onChange={(e) => setProposalMessage(e.target.value)}
                      placeholder="E.g., Hi! I have 2 years of experience and am available immediately. I have standard uniform ready."
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-slate-300 text-sm focus:outline-none focus:border-electric/50 focus:bg-white/10 focus:ring-1 focus:ring-electric/30 transition-all placeholder:text-slate-500 resize-none"
                    ></textarea>
                  </div>

                  <div className="pt-2">
                    <button type="button" onClick={handleSubmitBid} disabled={!modalBidAmount || modalBidAmount < 100} className="w-full btn-primary !py-3.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                      {currentJob.paymentmodel === "bid" ? "Place Your Bid" : "Submit Application"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function JobDetail() {
  return <JobDetailContent />;
}
