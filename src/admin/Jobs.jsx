import React, { useEffect, useState } from "react";
import { 
  Search, 
  Eye, 
  Trash2,
  Calendar,
  Building2,
  MapPin,
  Clock,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
  Briefcase,
  History,
  MoreHorizontal
} from "lucide-react";
import { supabase } from "../supabaseClient";
import { toast } from "react-hot-toast";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchJobs();
  }, []);

  async function fetchJobs() {
    setLoading(true);
    try {
      // Primary attempt with profile join
      const { data, error } = await supabase
        .from("jobs")
        .select(`
          *,
          hirer:profiles!user_id(full_name, email)
        `)
        .order("createdat", { ascending: false });

      if (error) {
        console.warn("Job join fetch failed, trying fallback...", error);
        
        // Fallback: Fetch jobs without join then fetch profiles manually
        const { data: jobData, error: jobError } = await supabase
          .from("jobs")
          .select("*")
          .order("createdat", { ascending: false });
        
        if (jobError) throw jobError;

        if (jobData && jobData.length > 0) {
          const userIds = [...new Set(jobData.map(j => j.user_id).filter(Boolean))];
          const { data: profiles, error: pError } = await supabase
            .from("profiles")
            .select("id, full_name, email")
            .in("id", userIds);
          
          if (!pError) {
            const pMap = Object.fromEntries(profiles.map(p => [p.id, p]));
            const merged = jobData.map(j => ({
              ...j,
              hirer: pMap[j.user_id] || { full_name: "Enterprise User" }
            }));
            setJobs(merged);
          } else {
            setJobs(jobData);
          }
        } else {
          setJobs([]);
        }
      } else {
        setJobs(data || []);
      }
    } catch (error) {
      toast.error("Error fetching marketplace data");
      console.error("Marketplace fetch error:", error);
    } finally {
      setLoading(false);
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;

    const { error } = await supabase
      .from("jobs")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error("Failed to delete job");
    } else {
      toast.success("Job deleted successfully");
      fetchJobs();
    }
  };

  const filteredJobs = jobs.filter(job => 
    job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.hirer?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    const activeStatues = ['open', 'Hiring (Active)'];
    if (activeStatues.includes(status)) {
      return <span className="inline-flex items-center space-x-2 text-emerald-600 bg-emerald-50 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest"><div className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></div><span>Active</span></span>;
    }
    if (status === 'closed') {
      return <span className="inline-flex items-center space-x-2 text-slate-400 bg-slate-50 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest"><span>Closed</span></span>;
    }
    return <span className="inline-flex items-center space-x-2 text-amber-600 bg-amber-50 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest"><span>{status}</span></span>;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Marketplace</h1>
          <p className="text-slate-500 font-medium">Moderate and monitor all active job postings</p>
        </div>
        
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search by mission or hirer..." 
            className="pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all w-80 text-sm font-medium shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/20 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Mission Details</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Primary Hirer</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Current Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Proposed Budget</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan="5" className="px-8 py-8"><div className="h-10 bg-slate-50 rounded-2xl w-full"></div></td>
                  </tr>
                ))
              ) : filteredJobs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center">
                      <div className="p-4 bg-slate-50 rounded-full mb-4">
                        <Briefcase className="w-8 h-8 text-slate-300" />
                      </div>
                      <p className="text-slate-900 font-black text-xl">No missions found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-indigo-50/30 transition-all group">
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">{job.title}</span>
                        <div className="flex items-center space-x-4 mt-2">
                          <div className="flex items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                            <MapPin className="w-3 h-3 mr-1.5 text-indigo-400" />
                            {job.location || "Remote"}
                          </div>
                          <div className="flex items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                            <History className="w-3 h-3 mr-1.5 text-indigo-400" />
                            {new Date(job.createdat).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center border border-slate-200">
                          <Building2 className="w-4 h-4 text-slate-400" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-800 leading-tight">{job.hirer?.full_name || "Enterprise"}</p>
                          <p className="text-[10px] text-slate-400 font-medium truncate max-w-[150px]">{job.hirer?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      {getStatusBadge(job.status)}
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center text-sm font-black text-slate-900">
                        <IndianRupee className="w-3.5 h-3.5 mr-0.5 text-indigo-600" />
                        {Number(job.salary).toLocaleString()}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                        <button className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all shadow-sm hover:shadow-md">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(job.id)} className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-xl transition-all shadow-sm hover:shadow-md">
                          <Trash2 className="w-4 h-4" />
                        </button>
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
  );
}
