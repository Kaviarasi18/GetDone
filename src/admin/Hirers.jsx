import React, { useEffect, useState } from "react";
import { 
  Search, 
  Eye, 
  UserX, 
  UserCheck,
  Building2,
  Mail,
  FileText,
  ShieldCheck,
  Building,
  Calendar,
  MoreHorizontal
} from "lucide-react";
import { supabase } from "../supabaseClient";
import { toast } from "react-hot-toast";

export default function Hirers() {
  const [hirers, setHirers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchHirers();
  }, []);

  async function fetchHirers() {
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("role", "hirer")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Error fetching hirers");
    } else {
      setHirers(data || []);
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
      toast.success(`Hirer ${status === 'suspended' ? 'suspended' : 'activated'}`);
      fetchHirers();
    }
  };

  const filteredHirers = hirers.filter(hirer => 
    hirer.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hirer.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Hirer Directory</h1>
          <p className="text-slate-500 font-medium">Manage corporate partners and acquisition leads</p>
        </div>
        
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search organizations..." 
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
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Partner Identity</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Contact Channel</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Post Volume</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Verification</th>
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
              ) : filteredHirers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center">
                      <div className="p-4 bg-slate-50 rounded-full mb-4">
                        <Building className="w-8 h-8 text-slate-300" />
                      </div>
                      <p className="text-slate-900 font-black text-xl">No partners found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredHirers.map((hirer) => (
                  <tr key={hirer.id} className="hover:bg-indigo-50/30 transition-all group">
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600 border border-sky-100 shadow-sm group-hover:scale-110 transition-transform">
                          <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors">{hirer.full_name || "Enterprise Client"}</p>
                          <div className="flex items-center text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                            <Calendar className="w-3 h-3 mr-1.5 text-sky-400" />
                            Joined {new Date(hirer.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-3 text-slate-600">
                        <div className="p-2 bg-slate-50 rounded-xl group-hover:bg-white transition-colors">
                          <Mail className="w-4 h-4 text-slate-400" />
                        </div>
                        <span className="text-sm font-bold truncate max-w-[180px]">{hirer.email}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <div className="inline-flex flex-col items-center bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100">
                        <span className="text-base font-black text-slate-900">{hirer.jobs_posted || 0}</span>
                        <div className="flex items-center space-x-1 text-[8px] text-slate-400 font-black uppercase tracking-widest mt-0.5">
                          <span>Missions</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className={`inline-flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border transition-all ${
                        hirer.status === 'suspended' 
                          ? 'bg-rose-50 text-rose-600 border-rose-100' 
                          : 'bg-emerald-50 text-emerald-600 border-emerald-100 shadow-sm shadow-emerald-200/50'
                      }`}>
                        {hirer.status === 'suspended' ? (
                          <><span>Suspended</span></>
                        ) : (
                          <>
                            <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                            <span>Verified</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                        <button className="p-2.5 bg-white text-slate-400 hover:text-indigo-600 rounded-xl shadow-sm border border-slate-100 transition-all">
                          <Eye className="w-4 h-4" />
                        </button>
                        {hirer.status === 'suspended' ? (
                          <button onClick={() => handleStatusUpdate(hirer.id, 'active')} className="p-2.5 bg-white text-slate-400 hover:text-emerald-600 rounded-xl shadow-sm border border-slate-100 transition-all" title="Activate Hirer">
                            <UserCheck className="w-4 h-4" />
                          </button>
                        ) : (
                          <button onClick={() => handleStatusUpdate(hirer.id, 'suspended')} className="p-2.5 bg-white text-slate-400 hover:text-amber-600 rounded-xl shadow-sm border border-slate-100 transition-all" title="Suspend Hirer">
                            <UserX className="w-4 h-4" />
                          </button>
                        )}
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
