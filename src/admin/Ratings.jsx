import React, { useEffect, useState } from "react";
import { 
  Star, 
  MessageSquare, 
  User, 
  Clock,
  TrendingUp,
  Search,
  CheckCircle2,
  AlertCircle,
  MoreHorizontal,
  ThumbsUp,
  ShieldCheck
} from "lucide-react";
import { supabase } from "../supabaseClient";
import { toast } from "react-hot-toast";

export default function Ratings() {
  const [workers, setWorkers] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      // Fetch user data with fallback for missing columns
      const { data: userData, error: userError } = await supabase
        .from("profiles")
        .select("*")
        .order("full_name", { ascending: true });

      if (userError) throw userError;
      
      // Filter for those with ratings or workers, ensuring rating/reviews_count exist
      const workersWithStats = (userData || []).map(u => ({
        ...u,
        rating: u.rating || 0,
        reviews_count: u.reviews_count || 0
      })).filter(u => u.role === 'worker' || u.reviews_count > 0);

      setWorkers(workersWithStats);

      // Fetch recent reviews with explicit joins
      const { data: reviewData, error: reviewError } = await supabase
        .from("ratings")
        .select(`
          *,
          worker:profiles!worker_id(full_name),
          hirer:profiles!hirer_id(full_name)
        `)
        .order("created_at", { ascending: false })
        .limit(10);

      if (reviewError) {
        console.warn("Join failed, trying fallback fetch", reviewError);
        // Fallback: fetch reviews without joins and then fetch profiles
        const { data: rawReviews, error: rawError } = await supabase
          .from("ratings")
          .select("*")
          .limit(10);
        
        if (rawError) {
          console.warn("Ratings table might not exist yet:", rawError);
          setRecentReviews([]);
          return;
        }

        if (rawReviews && rawReviews.length > 0) {
          const profileIds = [...new Set([...rawReviews.map(r => r.worker_id), ...rawReviews.map(r => r.hirer_id)])];
          const { data: profiles, error: pError } = await supabase
            .from("profiles")
            .select("id, full_name")
            .in("id", profileIds);
          
          if (!pError) {
            const pMap = Object.fromEntries(profiles.map(p => [p.id, p]));
            const merged = rawReviews.map(r => ({
              ...r,
              worker: pMap[r.worker_id] || { full_name: "Unknown Worker" },
              hirer: pMap[r.hirer_id] || { full_name: "Unknown Hirer" }
            }));
            setRecentReviews(merged);
          } else {
            setRecentReviews(rawReviews);
          }
        }
      } else {
        setRecentReviews(reviewData || []);
      }

    } catch (error) {
      toast.error("Error fetching rating data");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const filteredWorkers = workers.filter(w => 
    w.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Trust & Quality</h1>
          <p className="text-slate-500 font-medium tracking-tight">Monitor platform standards and worker feedback</p>
        </div>
        
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search workers..." 
            className="pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all w-64 text-sm font-medium shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/20 overflow-hidden">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-indigo-50 rounded-xl">
                  <TrendingUp className="w-5 h-5 text-indigo-600" />
                </div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Performance Leaderboard</h3>
              </div>
            </div>
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Excellence Tier</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Satisfaction</th>
                    <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Volume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {loading ? (
                    [...Array(6)].map((_, i) => (
                      <tr key={i} className="animate-pulse"><td colSpan="3" className="px-8 py-8"><div className="h-10 bg-slate-50 rounded-2xl w-full"></div></td></tr>
                    ))
                  ) : filteredWorkers.length === 0 ? (
                    <tr><td colSpan="3" className="px-8 py-20 text-center text-slate-400 font-bold">No records found.</td></tr>
                  ) : (
                    filteredWorkers.map((worker) => (
                      <tr key={worker.id} className="hover:bg-indigo-50/30 transition-all group">
                        <td className="px-8 py-6">
                          <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-black text-sm border border-slate-200 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all">
                              {worker.full_name?.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-black text-slate-900 leading-tight">{worker.full_name}</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{worker.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center justify-center">
                            <div className="flex items-center space-x-2 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-100/50">
                              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                              <span className="text-sm font-black text-amber-700">{Number(worker.rating || 0).toFixed(1)}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-center">
                          <div className="inline-flex flex-col items-center">
                            <span className="text-sm font-black text-slate-900">{worker.reviews_count || 0}</span>
                            <span className="text-[8px] text-slate-400 font-black uppercase tracking-[0.1em]">Testimonials</span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/20">
            <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8 flex items-center">
              <MessageSquare className="w-5 h-5 mr-3 text-indigo-600" />
              Live Feedback
            </h3>
            <div className="space-y-8 relative">
              <div className="absolute left-3 top-0 bottom-0 w-px bg-slate-100 -z-0"></div>
              {loading ? (
                [...Array(3)].map((_, i) => <div key={i} className="h-32 bg-slate-50 rounded-3xl animate-pulse"></div>)
              ) : recentReviews.length === 0 ? (
                <div className="text-center py-10">
                  <div className="p-4 bg-slate-50 rounded-full w-fit mx-auto mb-4">
                    <MessageSquare className="w-6 h-6 text-slate-300" />
                  </div>
                  <p className="text-sm text-slate-400 font-black uppercase tracking-widest">No activity</p>
                </div>
              ) : (
                recentReviews.map((review) => (
                  <div key={review.id} className="relative z-10 pl-8 group">
                    <div className="absolute left-0 top-1.5 w-6 h-6 rounded-full bg-white border-4 border-indigo-50 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-indigo-500 group-hover:scale-150 transition-transform"></div>
                    </div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{review.hirer?.full_name}</span>
                      </div>
                      <div className="flex items-center space-x-1.5 bg-amber-50 px-2.5 py-1 rounded-lg">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                        <span className="text-[10px] font-black text-amber-700">{review.rating}</span>
                      </div>
                    </div>
                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100 group-hover:bg-white group-hover:shadow-lg group-hover:shadow-slate-200/50 transition-all">
                      <p className="text-xs text-slate-600 font-medium italic leading-relaxed">
                        "{review.review || "Perfect professional service."}"
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-3 text-[10px] font-bold">
                      <p className="text-slate-400 uppercase tracking-widest">Ref: <span className="text-indigo-600">{review.worker?.full_name}</span></p>
                      <div className="flex items-center text-slate-300">
                        <Clock className="w-3 h-3 mr-1" />
                        {new Date(review.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-indigo-600 p-8 rounded-[2.5rem] shadow-2xl shadow-indigo-500/30 text-white relative overflow-hidden group">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-indigo-500/50 rounded-full blur-3xl transition-transform group-hover:scale-150 duration-700"></div>
            <div className="relative z-10">
              <div className="flex items-center space-x-3 mb-4">
                <ShieldCheck className="w-6 h-6 text-indigo-300" />
                <h4 className="text-lg font-black tracking-tight">Trust Systems</h4>
              </div>
              <p className="text-xs text-indigo-100 leading-relaxed font-medium opacity-80">
                Automated sentiment analysis helps flag outliers and maintain the ecosystem's integrity.
              </p>
              <button className="mt-6 w-full py-3 bg-white/10 hover:bg-white text-indigo-100 hover:text-indigo-600 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl border border-white/10 transition-all">
                Audit Guidelines
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
