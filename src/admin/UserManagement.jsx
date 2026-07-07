import React, { useEffect, useState } from "react";
import { 
  Search, 
  UserX, 
  UserCheck, 
  Trash2,
  Filter,
  User,
  Shield,
  Briefcase,
  Star
} from "lucide-react";
import { supabase } from "../supabaseClient";
import { toast } from "react-hot-toast";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Error fetching users");
    } else {
      setUsers(data || []);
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
      toast.success(`User ${status === 'suspended' ? 'suspended' : 'activated'}`);
      fetchUsers();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure? This delete is permanent.")) return;
    const { error } = await supabase.from("profiles").delete().eq("id", id);
    if (error) toast.error("Delete failed");
    else { toast.success("User deleted"); fetchUsers(); }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === "all" || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white/40 backdrop-blur-md p-6 rounded-3xl border border-white/20 shadow-xl">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">User Community</h1>
          <p className="text-slate-500 mt-1">Manage workers, hirers, and administrators in one place.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              className="pl-12 pr-6 py-3 bg-white/60 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all w-72 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex bg-white/60 p-1 rounded-2xl border border-slate-200">
             {['all', 'worker', 'hirer', 'admin'].map(role => (
               <button 
                key={role}
                onClick={() => setFilterRole(role)}
                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                  filterRole === role ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "text-slate-500 hover:bg-slate-100"
                }`}
               >
                 {role}
               </button>
             ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-white/40 rounded-3xl animate-pulse border border-white/20"></div>
          ))
        ) : filteredUsers.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white/20 backdrop-blur-md rounded-3xl border border-dashed border-slate-300">
            <User className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">No users found matching your filters.</p>
          </div>
        ) : (
          filteredUsers.map((user) => (
            <div key={user.id} className="group bg-white/60 hover:bg-white backdrop-blur-lg p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl ${
                    user.role === 'admin' ? 'bg-indigo-100 text-indigo-600' :
                    user.role === 'hirer' ? 'bg-blue-100 text-blue-600' :
                    'bg-emerald-100 text-emerald-600'
                  }`}>
                    {user.full_name?.charAt(0) || user.email?.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{user.full_name || "New User"}</h3>
                    <p className="text-xs text-slate-500 truncate w-40">{user.email}</p>
                  </div>
                </div>
                <div className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                  user.role === 'admin' ? 'bg-indigo-50 border-indigo-100 text-indigo-600' :
                  user.role === 'hirer' ? 'bg-blue-50 border-blue-100 text-blue-600' :
                  'bg-emerald-50 border-emerald-100 text-emerald-600'
                }`}>
                  {user.role}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-6">
                 <div className="bg-slate-50 p-2 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-1">Joined</p>
                    <p className="text-xs font-bold text-slate-700">{new Date(user.created_at).toLocaleDateString()}</p>
                 </div>
                 <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 text-right">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-1">Status</p>
                    <p className={`text-xs font-black uppercase ${user.status === 'suspended' ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {user.status || 'Active'}
                    </p>
                 </div>
              </div>

              {user.role === 'worker' && (
                <div className="flex items-center space-x-4 mb-6 px-1">
                  <div className="flex items-center">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400 mr-1" />
                    <span className="text-xs font-bold text-slate-700">{user.rating || "0.0"}</span>
                  </div>
                  <div className="flex items-center">
                    <Briefcase className="w-3 h-3 text-slate-400 mr-1" />
                    <span className="text-xs font-bold text-slate-700">{user.completed_jobs || "0"} Done</span>
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-2">
                {user.status === 'suspended' ? (
                  <button 
                    onClick={() => handleStatusUpdate(user.id, 'active')}
                    className="flex-1 flex items-center justify-center space-x-2 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-500/20"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Activate</span>
                  </button>
                ) : (
                  <button 
                    onClick={() => handleStatusUpdate(user.id, 'suspended')}
                    className="flex-1 flex items-center justify-center space-x-2 py-2.5 bg-slate-100 hover:bg-amber-50 text-slate-600 hover:text-amber-600 rounded-xl text-xs font-bold transition-all border border-transparent hover:border-amber-200"
                  >
                    <UserX className="w-4 h-4" />
                    <span>Suspend</span>
                  </button>
                )}
                <button 
                  onClick={() => handleDelete(user.id)}
                  className="p-2.5 bg-rose-50 hover:bg-rose-500 text-rose-500 hover:text-white rounded-xl transition-all border border-rose-100 hover:border-rose-500 shadow-sm"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
