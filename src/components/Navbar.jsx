import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { Menu, X, Home, Search, LogIn, UserPlus, LogOut, User, ChevronDown } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const getInitialUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
      } catch (error) {
        console.error("Error getting user:", error);
      } finally {
        setLoading(false);
      }
    };
    getInitialUser();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => { subscription.unsubscribe(); };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setOpen(false);
    navigate("/");
  };

  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;

  return (
    <nav className={`sticky top-0 z-50 ${user ? "hidden md:block" : ""}`}>
      <div className="glass-strong">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-16 md:h-20">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-electric to-neon flex items-center justify-center shadow-lg shadow-electric/20 group-hover:shadow-electric/40 transition-all duration-300 group-hover:scale-105">
              <span className="text-white font-black text-sm md:text-base">G</span>
            </div>
            <span className="text-white font-bold text-lg md:text-xl tracking-tight">GetDone</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-slate-300 hover:text-white transition-colors text-sm font-medium relative group">
              Home
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-electric to-neon transition-all duration-300 group-hover:w-full" />
            </Link>
            <a href="/#how-it-works" className="text-slate-300 hover:text-white transition-colors text-sm font-medium relative group">
              How It Works
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-electric to-neon transition-all duration-300 group-hover:w-full" />
            </a>
            <Link to="/job-find" className="text-slate-300 hover:text-white transition-colors text-sm font-medium relative group">
              Find Jobs
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-electric to-neon transition-all duration-300 group-hover:w-full" />
            </Link>

            {!loading && (
              user ? (
                <div className="flex items-center gap-3 pl-6 border-l border-white/10">
                  <button onClick={() => navigate("/account")} className="flex items-center gap-2 group cursor-pointer">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="" className="w-9 h-9 rounded-full object-cover border-2 border-electric/50 group-hover:border-electric transition-all" />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-electric to-neon flex items-center justify-center text-white font-bold text-sm">
                        {(user.email || "U").charAt(0).toUpperCase()}
                      </div>
                    )}
                  </button>
                  <button onClick={() => navigate("/account")} className="text-slate-300 hover:text-white text-sm font-medium transition-colors cursor-pointer">
                    My Profile
                  </button>
                  <button onClick={handleLogout} className="px-4 py-2 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-500/30 transition-all duration-200 cursor-pointer">
                    <LogOut className="w-4 h-4 inline mr-1.5" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 pl-6 border-l border-white/10">
                  <button onClick={() => navigate("/login")} className="text-slate-300 hover:text-white text-sm font-medium transition-colors cursor-pointer">
                    Login
                  </button>
                  <button onClick={() => navigate("/register")} className="btn-primary !py-2.5 !px-5 text-xs cursor-pointer">
                    <UserPlus className="w-4 h-4" />
                    Get Started
                  </button>
                </div>
              )
            )}
          </div>

          <div className="md:hidden flex items-center gap-2">
            {!loading && !user && (
              <button onClick={() => navigate("/register")} className="btn-primary !py-2 !px-4 text-xs cursor-pointer">
                Get Started
              </button>
            )}
            <button onClick={() => setOpen(!open)} className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer">
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden glass-strong border-t border-white/10 animate-fadeInDown">
          <div className="px-4 py-4 space-y-2">
            <Link to="/" className="flex items-center gap-3 px-4 py-3 text-slate-300 font-medium rounded-xl hover:bg-white/5 transition-all" onClick={() => setOpen(false)}>
              <Home className="w-5 h-5 text-slate-500" />
              Home
            </Link>
            <Link to="/job-find" className="flex items-center gap-3 px-4 py-3 text-slate-300 font-medium rounded-xl hover:bg-white/5 transition-all" onClick={() => setOpen(false)}>
              <Search className="w-5 h-5 text-slate-500" />
              Find Jobs
            </Link>
            <a href="/#how-it-works" className="flex items-center gap-3 px-4 py-3 text-slate-300 font-medium rounded-xl hover:bg-white/5 transition-all" onClick={() => setOpen(false)}>
              <ChevronDown className="w-5 h-5 text-slate-500" />
              How It Works
            </a>
            {!loading && (
              user ? (
                <div className="border-t border-white/10 pt-3 mt-3 space-y-2">
                  <button onClick={() => { setOpen(false); navigate("/account"); }} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl hover:bg-white/5 transition-all cursor-pointer">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover border-2 border-electric/50" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-electric to-neon flex items-center justify-center text-white font-bold text-sm shrink-0">
                        {(user.email || "U").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="text-left">
                      <span className="block text-sm font-semibold text-white">My Account</span>
                      <span className="block text-xs text-slate-400 truncate max-w-[180px]">{user.email}</span>
                    </div>
                  </button>
                  <button onClick={handleLogout} className="w-full text-left px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 font-medium transition-all text-sm cursor-pointer">
                    <LogOut className="w-4 h-4 inline mr-2" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="border-t border-white/10 pt-3 mt-3 space-y-2 px-2">
                  <button onClick={() => { setOpen(false); navigate("/login"); }} className="block w-full text-center px-4 py-3 font-semibold text-slate-300 bg-white/5 hover:bg-white/10 rounded-xl transition-all cursor-pointer text-sm">
                    <LogIn className="w-4 h-4 inline mr-2" />
                    Login
                  </button>
                  <button onClick={() => { setOpen(false); navigate("/register"); }} className="btn-primary w-full cursor-pointer text-sm">
                    <UserPlus className="w-4 h-4" />
                    Create Account
                  </button>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
