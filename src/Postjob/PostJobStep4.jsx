import { useState, useEffect } from "react";
import { useAuth } from "../context/Usercontext";
import { usePostJob } from "../context/PostJobContext";
import { getWalletBalance } from "../server/Walletserver";
import { CURRENCY_SYMBOL, formatCurrency } from "../lib/currency";
import { WalletIcon } from "@heroicons/react/24/solid";

export default function Step4({ onSubmit }) {
  const { job, setJob, errors, touchedSteps } = usePostJob();
  const { user } = useAuth();
  const isTouched = touchedSteps[4];
  const [walletBalance, setWalletBalance] = useState(null);
  const [walletLoading, setWalletLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    getWalletBalance(user.id)
      .then((w) => setWalletBalance(w))
      .catch(() => {})
      .finally(() => setWalletLoading(false));
  }, [user]);

  const jobBudget = job.budgetType !== "bid" ? Number(job.budget) : 0;
  const hasEnough = walletBalance && jobBudget > 0 ? walletBalance.available >= jobBudget : true;

  return (
    <section className="max-w-3xl mx-auto p-8 md:p-10 bg-white rounded-2xl border border-gray-100 shadow-md shadow-slate-100/80 hover:shadow-lg hover:shadow-slate-200/60 transition-all duration-300 mb-24">

      <div className="mb-8">
        <span className="text-xs font-bold tracking-wider text-blue-600 uppercase">
          Step 4
        </span>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mt-1">
          Budget & Review
        </h2>
        <p className="text-gray-500 text-sm mt-1.5 leading-relaxed">
          Select how you want to pay and review all the details before publishing your listing.
        </p>
      </div>

      {/* Wallet Balance Indicator */}
      <div className={`p-4 rounded-xl border flex items-start gap-3 text-sm ${
        walletLoading ? "bg-gray-50 border-gray-200" :
        hasEnough ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"
      }`}>
        <WalletIcon className={`w-5 h-5 mt-0.5 ${
          walletLoading ? "text-gray-400" :
          hasEnough ? "text-emerald-500" : "text-red-500"
        }`} />
        <div>
          <p className={`font-bold ${
            walletLoading ? "text-gray-500" :
            hasEnough ? "text-emerald-700" : "text-red-700"
          }`}>
            {walletLoading ? "Checking wallet..." :
             hasEnough ? "Sufficient Wallet Balance" :
             "Insufficient Wallet Balance"}
          </p>
          <p className={`text-xs mt-0.5 ${
            walletLoading ? "text-gray-400" :
            hasEnough ? "text-emerald-600" : "text-red-600"
          }`}>
            {walletLoading ? "" :
             hasEnough
               ? `Available: ${formatCurrency(walletBalance.available)} (Job cost: ${formatCurrency(jobBudget)})`
               : `Available: ${formatCurrency(walletBalance.available)} — You need ${formatCurrency(jobBudget)} to post this job. Add money to your wallet.`}
          </p>
        </div>
      </div>

      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="budget-type" className="block text-sm font-semibold text-gray-700 mb-2">
              Payment Model <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                id="budget-type"
                className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 appearance-none cursor-pointer font-medium
                  ${errors.budgetType && isTouched
                    ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
                    : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
                  }`}
                value={job.budgetType}
                onChange={(e) => setJob({ ...job, budgetType: e.target.value })}
              >
                <option value="fixed">Fixed Price</option>
                <option value="hour">Per Hour Rate</option>
                <option value="day">Per Day Rate</option>
                <option value="bid">Open to Bids</option>
              </select>
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            {errors.budgetType && isTouched && (
              <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.budgetType}
              </p>
            )}
          </div>

          {job.budgetType !== "bid" && (
            <div>
              <label htmlFor="budget-amount" className="block text-sm font-semibold text-gray-700 mb-2">
                Amount ({CURRENCY_SYMBOL}) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 font-bold text-sm">
                  {job.budgetType === "hour" ? `${CURRENCY_SYMBOL}/hr` : job.budgetType === "day" ? `${CURRENCY_SYMBOL}/day` : CURRENCY_SYMBOL}
                </div>
                <input
                  id="budget-amount"
                  className={`w-full border pl-16 pr-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 placeholder-gray-400 font-medium
                    ${errors.budget && isTouched
                      ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
                      : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
                    }`}
                  placeholder="e.g. 500"
                  value={job.budget}
                  onChange={(e) => setJob({ ...job, budget: e.target.value })}
                />
              </div>
              {errors.budget && isTouched && (
                <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
                  <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.budget}
                </p>
              )}
            </div>
          )}
        </div>
        <div>
  <label className="block text-sm font-semibold text-gray-700 mb-2">
    Payment Method <span className="text-red-500">*</span>
  </label>

  <div className="relative">
    <select
      className={`w-full border px-4 py-3 rounded-xl focus:ring-4 focus:outline-none transition-all duration-200 text-gray-900 bg-gray-50/20 appearance-none cursor-pointer font-medium
        ${errors.paymentMethod && isTouched
          ? "border-red-500 focus:ring-red-500/10 focus:border-red-600"
          : "border-gray-200 focus:ring-blue-500/10 focus:border-blue-600"
        }`}
      value={job.paymentMethod || ""}
      onChange={(e) =>
        setJob({ ...job, paymentMethod: e.target.value })
      }
    >
      <option value="">Select Payment Method</option>
      <option value="UPI">UPI</option>
      <option value="Bank Transfer">Bank Transfer</option>
      <option value="Cash">Cash</option>
      <option value="UPI / Cash">UPI / Cash</option>
      <option value="UPI / Bank Transfer">
        UPI / Bank Transfer
      </option>
    </select>
    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-500">
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  </div>
  {errors.paymentMethod && isTouched && (
    <p className="mt-1.5 text-xs text-red-500 font-semibold animate-fadeIn flex items-center gap-1">
      <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      {errors.paymentMethod}
    </p>
  )}
</div>
<div>
  <label className="block text-sm font-semibold text-gray-700 mb-2">
    Payment Release <span className="text-red-500">*</span>
  </label>

  <select
    className="w-full border border-gray-200 px-4 py-3 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 focus:outline-none"
    value={job.paymentRelease || ""}
    onChange={(e) =>
      setJob({ ...job, paymentRelease: e.target.value })
    }
  >
    <option value="">Select Payment Release</option>
    <option value="Immediately after completion">
      Immediately after completion
    </option>
    <option value="Same day after work completion">
      Same day after work completion
    </option>
    <option value="Weekly payout">
      Weekly payout
    </option>
    <option value="Monthly payout">
      Monthly payout
    </option>
  </select>
</div>
        {/* REVIEW SUMMARY SECTION */}
        <div className="bg-slate-50/50 border border-slate-100/80 rounded-2xl p-6 md:p-8 space-y-5">
          <h3 className="text-xs font-bold text-gray-950 uppercase tracking-wider mb-2">
            Listing Summary Review
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 text-sm">
            <div className="space-y-1">
              <span className="text-gray-400 text-xs font-bold block uppercase tracking-wide">Job Title</span>
              <span className="font-semibold text-gray-900 text-sm leading-relaxed block">{job.title || "—"}</span>
            </div>

            <div className="space-y-1">
              <span className="text-gray-400 text-xs font-bold block uppercase tracking-wide">Category</span>
              <span className="font-semibold text-gray-900 text-sm block">
                {job.category ? (
                  <span className="bg-blue-50 text-blue-700 text-xs px-3 py-1 rounded-full font-bold inline-block border border-blue-100">
                    {job.category}
                  </span>
                ) : "—"}
              </span>
            </div>
               
            <div className="space-y-1">
              <span className="text-gray-400 text-xs font-bold block uppercase tracking-wide">Workers Required</span>
              <span className="font-semibold text-gray-900 text-sm block">{job.workers} worker(s)</span>
            </div>

            <div className="space-y-1">
              <span className="text-gray-400 text-xs font-bold block uppercase tracking-wide">Location</span>
              <span className="font-semibold text-gray-900 text-sm block">
                {job.streetAddress ? `${job.streetAddress}, ${job.area}, ${job.city} - ${job.pincode}` : "—"}
              </span>
            </div>
             <div className="space-y-1">
  <span className="text-gray-400 text-xs font-bold block uppercase tracking-wide">
    Payment Model
  </span>
  <span className="font-semibold text-gray-900 text-sm block">
    {job.budgetType || "—"}
  </span>
</div>

<div className="space-y-1">
  <span className="text-gray-400 text-xs font-bold block uppercase tracking-wide">
    Salary
  </span>
  <span className="font-semibold text-gray-900 text-sm block">
    {formatCurrency(job.budget)}
  </span>
</div>

<div className="space-y-1">
  <span className="text-gray-400 text-xs font-bold block uppercase tracking-wide">
    Payment Method
  </span>
  <span className="font-semibold text-gray-900 text-sm block">
    {job.paymentMethod || "—"}
  </span>
</div>

<div className="space-y-1">
  <span className="text-gray-400 text-xs font-bold block uppercase tracking-wide">
    Payment Release
  </span>
  <span className="font-semibold text-gray-900 text-sm block">
    {job.paymentRelease || "—"}
  </span>
</div>
            <div className="space-y-1 col-span-1 md:col-span-2">
              <span className="text-gray-400 text-xs font-bold block uppercase tracking-wide">Date & Duration</span>
              <span className="font-semibold text-gray-900 text-sm block">
                {job.date || "—"} {job.duration ? `(${job.duration})` : ""}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-gray-100">
        <button
          onClick={onSubmit}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-200 active:scale-98 flex items-center justify-center gap-2.5 cursor-pointer text-base"
        >
          Post Job Listing
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        </button>
      </div>

    </section>
  );
}