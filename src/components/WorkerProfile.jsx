import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { getRatingsForWorker } from "../server/Jobserver";
import Navbar from "./Navbar";
import { HiStar, HiOutlineLocationMarker, HiOutlineBriefcase, HiOutlineClock, HiArrowLeft, HiOutlineShieldCheck } from "react-icons/hi";
import { StarIcon } from "@heroicons/react/24/solid";

export default function WorkerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWorkerData() {
      try {
        setLoading(true);
        const { data: profData } = await supabase.from("profiles").select("*").eq("id", id).maybeSingle();
        setProfile(profData);
        const reviewsData = await getRatingsForWorker(id);
        const enrichedReviews = await Promise.all(reviewsData.map(async (rev) => {
          const { data: hirer } = await supabase.from("profiles").select("full_name, avatar_url").eq("id", rev.hirer_id).maybeSingle();
          return { ...rev, hirer };
        }));
        setReviews(enrichedReviews);
      } catch (err) { console.error("Error fetching worker profile:", err); }
      finally { setLoading(false); }
    }
    if (id) fetchWorkerData();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen"><Navbar /><div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-4 border-electric border-t-transparent rounded-full animate-spin"></div></div></div>
  );

  if (!profile) return (
    <div className="min-h-screen"><Navbar /><div className="text-center py-20"><h2 className="text-2xl font-bold text-white">Worker not found</h2><button onClick={() => navigate(-1)} className="mt-4 text-electric font-bold cursor-pointer">Go Back</button></div></div>
  );

  return (
    <div className="min-h-screen pb-20">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-electric font-bold mb-8 transition cursor-pointer"><HiArrowLeft /> Back</button>

        <div className="glass rounded-3xl p-8 border border-white/10 mb-8">
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
            <div className="w-32 h-32 rounded-3xl bg-gradient-to-br from-electric/20 to-neon/20 flex items-center justify-center text-4xl font-bold text-electric border-4 border-white/5 overflow-hidden">
              {profile.avatar_url ? <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" /> : profile.full_name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-extrabold text-white">{profile.full_name}</h1>
              <p className="text-electric font-bold mt-1 text-lg">{profile.skills_or_company || "Professional Worker"}</p>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-6">
                <div className="flex items-center gap-1.5 glass border border-amber-500/20 px-4 py-2 rounded-2xl">
                  <StarIcon className="w-5 h-5 text-amber-400" /><span className="font-black text-lg text-white">{profile.rating || "5.0"}</span><span className="text-xs font-bold text-slate-500">({profile.reviews_count || 0} Reviews)</span>
                </div>
                <div className="flex items-center gap-1.5 glass border border-electric/20 px-4 py-2 rounded-2xl">
                  <HiOutlineShieldCheck className="w-5 h-5 text-electric" /><span className="font-bold text-slate-300">Verified Partner</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                <div className="flex items-start gap-3"><HiOutlineLocationMarker className="text-slate-500 text-xl shrink-0" /><div><span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Address</span><span className="text-slate-300 font-bold">{profile.address || "Chennai, Tamil Nadu"}</span></div></div>
                <div className="flex items-start gap-3"><HiOutlineClock className="text-slate-500 text-xl shrink-0" /><div><span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Experience</span><span className="text-slate-300 font-bold">{profile.experience || "Not specified"}</span></div></div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-extrabold text-white px-2">Recent Reviews</h2>
          {reviews.length === 0 ? (
            <div className="glass rounded-3xl p-12 text-center border border-white/10 text-slate-500">No reviews yet for this worker.</div>
          ) : (
            <div className="grid gap-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="glass rounded-2xl p-6 border border-white/10">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-electric/20 to-neon/20 flex items-center justify-center font-bold text-electric overflow-hidden">
                        {rev.hirer?.avatar_url ? <img src={rev.hirer.avatar_url} className="w-full h-full object-cover" /> : rev.hirer?.full_name?.charAt(0) || "E"}
                      </div>
                      <div><p className="font-bold text-white text-sm">{rev.hirer?.full_name || "Employer"}</p><p className="text-[10px] text-slate-500 font-medium">{new Date(rev.created_at).toLocaleDateString()}</p></div>
                    </div>
                    <div className="flex items-center gap-0.5 glass border border-amber-500/20 px-2 py-1 rounded-lg"><HiStar className="text-amber-400" /><span className="text-xs font-black text-amber-400">{rev.rating}.0</span></div>
                  </div>
                  <p className="text-slate-400 text-sm leading-relaxed italic">&ldquo;{rev.review || "Excellent work and very professional."}&rdquo;</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
