import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { createRating, getRatingByJobAndHirer } from "../server/Jobserver";

export default function RatingForm({ jobId, workerId, hirerId, onSaved }) {
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [existing, setExisting] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function check() {
      try {
        const res = await getRatingByJobAndHirer(jobId, hirerId);
        if (!mounted) return;
        if (res) { setExisting(res); setRating(res.rating || 5); setReview(res.review || ""); }
      } catch (err) { console.error("Error checking existing rating:", err); }
    }
    if (jobId && hirerId) check();
    return () => (mounted = false);
  }, [jobId, hirerId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!jobId || !workerId || !hirerId) return toast.error("Missing context for rating.");
    if (rating < 1 || rating > 5) return toast.error("Rating must be between 1 and 5.");
    setSubmitting(true);
    try {
      if (existing) { toast.error("You have already rated this worker for this job."); setSubmitting(false); return; }
      const created = await createRating({ job_id: jobId, worker_id: workerId, hirer_id: hirerId, rating, review });
      if (created) { toast.success("Rating submitted"); setExisting(created); if (onSaved) onSaved(created); }
      else { toast.error("Failed to save rating."); }
    } catch (err) { console.error(err); toast.error("Error submitting rating."); }
    finally { setSubmitting(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setRating(n)} className={`w-9 h-9 rounded-lg text-sm font-bold transition-all cursor-pointer ${n <= rating ? "bg-amber-500/20 text-amber-400 border border-amber-500/30" : "bg-white/5 text-slate-500 border border-white/10 hover:border-amber-500/20"}`}>
            {n} ★
          </button>
        ))}
        <span className="text-sm text-slate-400 ml-2">{rating} / 5</span>
      </div>
      <textarea value={review} onChange={(e) => setReview(e.target.value)} placeholder="Optional review (helpful feedback for the worker)" className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-slate-300 focus:outline-none focus:border-electric/50 focus:ring-1 focus:ring-electric/30 placeholder:text-slate-500 resize-none" rows={3} />
      <button disabled={submitting || existing} className="btn-primary !py-2 text-sm cursor-pointer disabled:opacity-60">
        {submitting ? "Saving..." : existing ? "Rated" : "Submit Rating"}
      </button>
    </form>
  );
}
