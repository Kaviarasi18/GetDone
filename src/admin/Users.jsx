import React, { useEffect, useState } from "react";
import { 
  Search, 
  MoreVertical, 
  Eye, 
  UserX, 
  UserCheck, 
  Trash2,
  Filter,
  ArrowUpDown,
  Mail,
  Calendar,
  Shield,
  MoreHorizontal
} from "lucide-react";
import { supabase } from "../supabaseClient";
import { toast } from "react-hot-toast";

export default function Users() {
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
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;

    const { error } = await supabase
      .from("profiles")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error("Failed to delete user");
    } else {
      toast.success("User deleted successfully");
      fetchUsers();
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === "all" || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">User Management</h1>
          <p className="text-slate-500 font-medium">Monitor and manage all platform participants</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              className="pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all w-72 text-sm font-medium shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select 
              className="pl-11 pr-8 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all appearance-none cursor-pointer shadow-sm min-w-[140px]"
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="worker">Workers</option>
              <option value="hirer">Hirers</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/20 overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">User Details</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Role & Permissions</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Platform Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Onboarding</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-8 py-6"><div className="flex items-center space-x-3"><div className="w-12 h-12 bg-slate-100 rounded-full"></div><div className="space-y-2"><div className="h-4 bg-slate-100 rounded w-32"></div><div className="h-3 bg-slate-50 rounded w-40"></div></div></div></td>
                    <td className="px-8 py-6"><div className="h-6 bg-slate-100 rounded-full w-20"></div></td>
                    <td className="px-8 py-6"><div className="h-6 bg-slate-100 rounded-full w-24"></div></td>
                    <td className="px-8 py-6"><div className="h-4 bg-slate-100 rounded w-24"></div></td>
                    <td className="px-8 py-6"><div className="h-4 bg-slate-100 rounded w-10 ml-auto"></div></td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center">
                      <div className="p-4 bg-slate-50 rounded-full mb-4">
                        <Search className="w-8 h-8 text-slate-300" />
                      </div>
                      <p className="text-slate-900 font-black text-xl">No results found</p>
                      <p className="text-slate-400 font-medium mt-1">Try adjusting your filters or search term</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-indigo-50/30 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center space-x-4">
                        <div className="relative">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-indigo-200">
                            {user.full_name?.charAt(0) || user.email?.charAt(0)}
                          </div>
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-white rounded-full ${user.status === 'suspended' ? 'bg-rose-500' : 'bg-emerald-500'}`}></div>
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{user.full_name || "Anonymous User"}</p>
                          <div className="flex items-center text-xs text-slate-400 font-medium mt-0.5">
                            <Mail className="w-3 h-3 mr-1" />
                            {user.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider border ${
                        user.role === 'admin' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                        user.role === 'hirer' ? 'bg-sky-50 text-sky-600 border-sky-100' :
                        'bg-emerald-50 text-emerald-600 border-emerald-100'
                      }`}>
                        <Shield className="w-3 h-3" />
                        <span>{user.role}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                        user.status === 'suspended' ? 'text-rose-600 bg-rose-50' : 'text-emerald-600 bg-emerald-50'
                      }`}>
                        {user.status === 'suspended' ? 'Suspended' : 'Verified'}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center text-sm text-slate-500 font-bold">
                        <Calendar className="w-4 h-4 mr-2 text-slate-300" />
                        {new Date(user.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0">
                        <button className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all shadow-sm hover:shadow-md" title="View Profile">
                          <Eye className="w-4 h-4" />
                        </button>
                        {user.status === 'suspended' ? (
                          <button 
                            onClick={() => handleStatusUpdate(user.id, 'active')}
                            className="p-2.5 text-slate-400 hover:text-emerald-600 hover:bg-white rounded-xl transition-all shadow-sm hover:shadow-md" 
                            title="Activate User"
                          >
                            <UserCheck className="w-4 h-4" />
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleStatusUpdate(user.id, 'suspended')}
                            className="p-2.5 text-slate-400 hover:text-amber-600 hover:bg-white rounded-xl transition-all shadow-sm hover:shadow-md" 
                            title="Suspend User"
                          >
                            <UserX className="w-4 h-4" />
                          </button>
                        )}
                        <button 
                          onClick={() => handleDelete(user.id)}
                          className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-white rounded-xl transition-all shadow-sm hover:shadow-md" 
                          title="Remove User"
                        >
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
        <div className="bg-slate-50/50 px-8 py-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
          <span>Showing {filteredUsers.length} of {users.length} users</span>
          <div className="flex items-center space-x-2">
            <button className="p-2 hover:bg-white rounded-lg transition-colors disabled:opacity-30" disabled>Previous</button>
            <button className="p-2 hover:bg-white rounded-lg transition-colors">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
