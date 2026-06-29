import React from "react";
import { Menu, Bell, Search, User } from "lucide-react";
import { useAuth } from "../../context/Usercontext";

export default function AdminHeader({ setIsOpen }) {
  const { profile } = useAuth();

  return (
    <header className="h-20 bg-white border-b border-slate-200 sticky top-0 z-30 px-4 lg:px-8">
      <div className="h-full flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button 
            className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
            onClick={() => setIsOpen(true)}
          >
            <Menu className="w-6 h-6 text-slate-600" />
          </button>
        </div>

        <div className="flex items-center space-x-3 md:space-x-6">
          <button className="relative p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all group">
            <Bell className="w-6 h-6" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white group-hover:scale-125 transition-transform"></span>
          </button>

          <div className="h-10 w-[1px] bg-slate-200 mx-1 hidden sm:block"></div>

          <div className="flex items-center space-x-3 bg-slate-50 pl-1 pr-3 py-1 rounded-full border border-slate-200 hover:border-indigo-300 transition-colors cursor-pointer group">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white ring-2 ring-transparent group-hover:ring-indigo-100 transition-all overflow-hidden">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Admin" className="w-full h-full object-cover" />
              ) : (
                <User className="w-6 h-6" />
              )}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-900 leading-tight truncate max-w-[120px]">
                {profile?.full_name || "Admin User"}
              </p>
              <p className="text-[10px] uppercase tracking-wider font-bold text-indigo-600">
                Administrator
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
