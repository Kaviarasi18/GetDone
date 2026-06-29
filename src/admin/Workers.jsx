import React, { useEffect, useState } from "react";
import { 
  Search, 
  Eye, 
  UserX, 
  UserCheck,
  Star,
  Trophy,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  Award,
  MoreHorizontal
} from "lucide-react";
import { supabase } from "../supabaseClient";
import { toast } from "react-hot-toast";

export default function Workers() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchWorkers();
  }, []);

  async function fetchWorkers() {
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("role", "worker")
      .order("rating", { ascending: false });

    if (error) {
      toast.error("Error fetching workers");
    } else {
      setWorkers(data || []);
    }
    setLoading(false);
  }

  const handleStatusUpdate = async (id, status) => {
    const { error } = await supabase
      .from("profiles")
      .update({ status })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update status");
    } else {
      toast.success(`Worker ${status === 'suspended' ? 'suspended' : 'activated'}`);
      fetchWorkers();
    }
  };

  const filteredWorkers = workers.filter(worker => 
    worker.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    worker.profession?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    worker.skills?.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Worker Ecosystem</h1>
          <p className="text-slate-500 font-medium font-sans">Verify and promote top performing talent</p>
        </div>
        
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search talent or skills..." 
            className="pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all w-80 text-sm font-medium shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm animate-pulse h-80"></div>
          ))
        ) : filteredWorkers.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white rounded-[2rem] border border-slate-200/60 shadow-sm">
            <div className="flex flex-col items-center">
              <div className="p-4 bg-slate-50 rounded-full mb-4">
                <Search className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-400 font-black text-xl">No talent found</p>
            </div>
          </div>
        ) : (
          filteredWorkers.map((worker) => (
            <div key={worker.id} className="bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-xl shadow-slate-200/10 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all flex flex-col h-full relative group overflow-hidden">
              <div className="absolute top-0 right-0 p-6 flex space-x-2 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                <button className="p-2.5 bg-white text-slate-400 hover:text-indigo-600 rounded-xl shadow-lg border border-slate-100 transition-all">
                  <Eye className="w-4 h-4" />
                </button>
                {worker.status === 'suspended' ? (
                  <button onClick={() => handleStatusUpdate(worker.id, 'active')} className="p-2.5 bg-white text-slate-400 hover:text-emerald-600 rounded-xl shadow-lg border border-slate-100 transition-all">
                    <UserCheck className="w-4 h-4" />
                  </button>
                ) : (
                  <button onClick={() => handleStatusUpdate(worker.id, 'suspended')} className="p-2.5 bg-white text-slate-400 hover:text-amber-600 rounded-xl shadow-lg border border-slate-100 transition-all">
                    <UserX className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-start space-x-5 mb-8">
                <div className="relative">
                  <div className="w-20 h-20 rounded-3xl bg-indigo-50 flex items-center justify-center border border-indigo-100 text-indigo-600 shadow-inner overflow-hidden">
                    {worker.avatar_url ? (
                      <img src={worker.avatar_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl font-black">{worker.full_name?.charAt(0)}</span>
                    )}
                  </div>
                  {worker.rating > 4.5 && (
                    <div className="absolute -top-2 -left-2 bg-amber-400 p-1.5 rounded-xl shadow-lg border-2 border-white">
                      <Award className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 pt-1">
                  <h3 className="font-black text-slate-900 text-lg leading-tight truncate">{worker.full_name}</h3>
                  <p className="text-[10px] text-indigo-600 font-black uppercase tracking-widest mt-1 bg-indigo-50 w-fit px-2 py-0.5 rounded-lg">{worker.profession || "Global Worker"}</p>
                  <div className="flex items-center mt-3 bg-slate-50 w-fit px-3 py-1 rounded-full border border-slate-100">
                    <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-black text-slate-700 ml-1.5">{Number(worker.rating || 0).toFixed(1)}</span>
                    <div className="w-1 h-1 rounded-full bg-slate-300 mx-2"></div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">{worker.reviews_count || 0} Reviews</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-auto">
                <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 group-hover:border-indigo-100 transition-colors">
                  <div className="flex items-center text-slate-400 mb-1.5">
                    <Trophy className="w-3.5 h-3.5 mr-1.5 text-indigo-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Experience</span>
                  </div>
                  <p className="text-sm font-black text-slate-900">{worker.experience || "0"} <span className="text-[10px] text-slate-400 uppercase">Years</span></p>
                </div>
                <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 group-hover:border-indigo-100 transition-colors">
                  <div className="flex items-center text-slate-400 mb-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Completed</span>
                  </div>
                  <p className="text-sm font-black text-slate-900">{worker.completed_jobs || "0"} <span className="text-[10px] text-slate-400 uppercase">Tasks</span></p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
                <div className={`flex items-center space-x-2 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  worker.status === 'suspended' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${worker.status === 'suspended' ? 'bg-rose-600' : 'bg-emerald-600 active-pulse'}`}></div>
                  <span>{worker.status === 'suspended' ? 'Suspended' : 'Status: Active'}</span>
                </div>
                <div className="flex -space-x-2 overflow-hidden">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="inline-block h-6 w-6 rounded-full ring-2 ring-white bg-slate-100"></div>
                  ))}
                  <div className="flex items-center justify-center h-6 w-6 rounded-full ring-2 ring-white bg-indigo-600 text-[8px] font-black text-white">+5</div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
