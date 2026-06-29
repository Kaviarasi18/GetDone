import React from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  UserRound, 
  Star, 
  BarChart3, 
  Settings, 
  LogOut,
  X,
  ShieldCheck,
  ChevronRight
} from "lucide-react";
import { supabase } from "../../supabaseClient";

const sidebarItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/admin" },
  { name: "Users", icon: Users, path: "/admin/users" },
  { name: "Jobs", icon: Briefcase, path: "/admin/jobs" },
  { name: "Ratings", icon: Star, path: "/admin/ratings" },
  { name: "Analytics", icon: BarChart3, path: "/admin/analytics" },
  { name: "Settings", icon: Settings, path: "/admin/settings" },
];

export default function Sidebar({ isOpen, setIsOpen }) {
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden backdrop-blur-md transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 text-slate-400 transform transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] border-r border-slate-800/50
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:inset-0
      `}>
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="p-8">
            <Link to="/admin" className="flex items-center space-x-4 group">
              <div className="relative">
                <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/40 group-hover:rotate-12 transition-transform duration-300">
                  <ShieldCheck className="text-white w-7 h-7" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-slate-900 rounded-full"></div>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black text-white tracking-tight leading-none">GetDone</span>
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-[0.2em] mt-1">Admin Panel</span>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto custom-scrollbar">
            <div className="px-4 mb-4">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Main Menu</p>
            </div>
            
            {sidebarItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`
                    flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 group
                    ${isActive 
                      ? "bg-indigo-600 text-white shadow-xl shadow-indigo-600/20 translate-x-1" 
                      : "hover:bg-white/5 hover:text-white"}
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <item.icon className={`w-5 h-5 transition-colors duration-300 ${isActive ? "text-white" : "text-slate-500 group-hover:text-indigo-400"}`} />
                    <span className="font-bold text-sm tracking-tight">{item.name}</span>
                  </div>
                  {isActive && <ChevronRight className="w-4 h-4 text-indigo-200" />}
                </Link>
              );
            })}
          </nav>

          {/* Footer / User Profile */}
          <div className="p-4 mt-auto">
            <div className="bg-white/5 rounded-[2rem] p-4 border border-white/5">
              <button
                onClick={handleLogout}
                className="flex items-center space-x-3 px-4 py-3 w-full rounded-2xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-all duration-300 group"
              >
                <div className="p-2 bg-slate-800 rounded-xl group-hover:bg-rose-500/20 transition-colors">
                  <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                </div>
                <span className="font-bold text-sm">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
