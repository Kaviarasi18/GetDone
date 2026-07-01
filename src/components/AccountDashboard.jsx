import React, { useState, useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/Usercontext";
import { DashboardSkeleton } from "./Skeletons";
import { formatCurrency } from "../lib/currency";
import { HiOutlineClipboardList, HiOutlineBookmark, HiOutlineChatAlt2, HiOutlineBell, HiOutlineBriefcase, HiOutlineLogout, HiStar, HiChevronRight, HiOutlineCash } from "react-icons/hi";

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(typeof window !== "undefined" ? window.innerWidth >= 768 : false);
  useEffect(() => {
    const handler = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return isDesktop;
}

const CARD_CONFIG = [
  { title: "Applications", subtitle: "Track your job applications", icon: HiOutlineClipboardList, path: "/account/application", gradient: "from-electric to-blue-700", lightText: "text-electric", countKey: "applications" },
  { title: "Saved Jobs", subtitle: "Your bookmarked listings", icon: HiOutlineBookmark, path: "/account/saved-jobs", gradient: "from-violet-500 to-purple-700", lightText: "text-violet-400", countKey: "saved" },
  { title: "Wallet", subtitle: "Balance & transactions", icon: HiOutlineCash, path: "/account/wallet", gradient: "from-emerald-500 to-teal-600", lightText: "text-emerald-400", countKey: "walletBalance", isWallet: true },
  { title: "Worker Chat", subtitle: "Messages as a worker", icon: HiOutlineChatAlt2, path: "/account/worker-messages", gradient: "from-emerald-500 to-teal-600", lightText: "text-emerald-400", countKey: "workerChatTotal", badgeKey: "unreadWorkerChat" },
  { title: "Hirer Chat", subtitle: "Messages as a hirer", icon: HiOutlineChatAlt2, path: "/account/hirer-messages", gradient: "from-indigo-500 to-blue-600", lightText: "text-blue-400", countKey: "employerChatTotal", badgeKey: "unreadEmployerChat" },
  { title: "Notifications", subtitle: "Alerts & status updates", icon: HiOutlineBell, path: "/account/notification", gradient: "from-neon to-rose-600", lightText: "text-neon", countKey: "notifications", badgeKey: "notifications" },
  { title: "My Posted Jobs", subtitle: "Jobs you've posted to get done", icon: HiOutlineBriefcase, path: "/account/posted-jobs", gradient: "from-amber-500 to-orange-500", lightText: "text-amber-400", countKey: "posted" },
];

export default function AccountDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const [profile, setProfile] = useState(null);
  const [counts, setCounts] = useState({ applications: 0, saved: 0, workerChatTotal: 0, unreadWorkerChat: 0, employerChatTotal: 0, unreadEmployerChat: 0, notifications: 0, posted: 0 });
  const [loading, setLoading] = useState(true);

  if (isDesktop) return <Navigate to="/account/application" replace />;

  useEffect(() => {
    if (!user?.id) return;
    const fetchData = async () => {
      try {
        setLoading(true);
        const { data: profData } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
        setProfile(profData);
        const [appsRes, savedRes, walletRes, workerConvRes, employerConvRes, notifRes, postedRes] = await Promise.all([
          supabase.from("applications").select("*", { count: "exact", head: true }).eq("user_id", user.id),
          supabase.from("saved_jobs").select("*", { count: "exact", head: true }).eq("user_id", user.id),
          supabase.from("wallets").select("balance, reserved_balance").eq("user_id", user.id).maybeSingle(),
          supabase.from("conversations").select("*", { count: "exact" }).eq("worker_id", user.id),
          supabase.from("conversations").select("*", { count: "exact" }).eq("employer_id", user.id),
          supabase.from("notifications").select("*", { count: "exact", head: true }).eq("user_id", user.id).eq("is_read", false),
          supabase.from("jobs").select("*", { count: "exact", head: true }).eq("user_id", user.id),
        ]);

        let unreadWorkerChat = 0;
        workerConvRes.data?.forEach(c => unreadWorkerChat += (c.unread_count_worker || 0));
        
        let unreadEmployerChat = 0;
        employerConvRes.data?.forEach(c => unreadEmployerChat += (c.unread_count_employer || 0));

        const walletBalance = walletRes?.balance ? Number(walletRes.balance) - Number(walletRes.reserved_balance) : 0;

        setCounts({ 
          applications: appsRes.count || 0, 
          saved: savedRes.count || 0, 
          walletBalance,
          workerChatTotal: workerConvRes.count || 0, 
          unreadWorkerChat,
          employerChatTotal: employerConvRes.count || 0,
          unreadEmployerChat,
          notifications: notifRes.count || 0, 
          posted: postedRes.count || 0 
        });
      } catch (err) { console.error("Dashboard fetch error:", err); } finally { setLoading(false); }
    };
    fetchData();
  }, [user]);

  const handleLogout = async () => { await supabase.auth.signOut(); navigate("/login"); };

  if (loading) return <DashboardSkeleton />;

  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const displayName = profile?.full_name || user?.user_metadata?.name || "User";
  const initials = displayName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="relative overflow-hidden px-5 pt-8 pb-16">
        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-electric/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-40 h-40 rounded-full bg-neon/10 blur-2xl pointer-events-none" />
        <div className="relative flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="w-16 h-16 rounded-2xl ring-2 ring-white/10 overflow-hidden bg-gradient-to-br from-electric to-neon flex items-center justify-center shadow-xl">
              {avatarUrl ? <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" /> : <span className="text-white font-black text-xl">{initials}</span>}
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-0.5">Welcome back</p>
            <h1 className="text-white text-xl font-extrabold leading-tight truncate">{displayName}</h1>
            <p className="text-slate-500 text-xs truncate mt-0.5">{user?.email}</p>
          </div>
        </div>
        <div className="relative mt-6 flex items-center gap-3 flex-wrap">
          <span className="flex items-center gap-1 glass border border-amber-500/20 text-amber-400 text-[10px] font-bold px-3 py-1 rounded-full">
            <HiStar className="text-amber-400 text-xs" />
            {profile?.rating ? `${profile.rating} Rating` : "No Rating"}
          </span>
          {profile?.completion_rate && (
            <span className="glass border border-emerald-500/20 text-emerald-400 text-[10px] font-bold px-3 py-1 rounded-full">
              ✓ {profile.completion_rate} Done
            </span>
          )}
        </div>
      </div>

      <div className="px-4 -mt-8 pb-6 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {CARD_CONFIG.slice(0, 2).map((card) => {
            const Icon = card.icon;
            const count = counts[card.countKey] ?? 0;
            return (
              <button key={card.title} onClick={() => navigate(card.path)} className="group glass rounded-2xl p-4 border border-white/10 text-left transition-all duration-200 hover:border-electric/30 hover:shadow-xl hover:shadow-electric/5 active:scale-[0.98] cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-electric/20 to-neon/20 text-electric flex items-center justify-center border border-white/10">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-3xl font-black text-white leading-none">{count}</p>
                <p className="text-xs font-bold mt-1 text-electric">{card.title}</p>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">{card.subtitle}</p>
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {CARD_CONFIG.slice(2).map((card) => {
            const Icon = card.icon;
            const count = counts[card.countKey] ?? 0;
            const badge = card.badgeKey ? counts[card.badgeKey] : 0;
            return (
              <button key={card.title} onClick={() => navigate(card.path)} className="group w-full glass rounded-2xl px-4 py-3.5 border border-white/10 text-left flex items-center gap-4 transition-all duration-200 hover:border-electric/30 hover:shadow-xl active:scale-[0.99] cursor-pointer">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shrink-0 shadow-sm`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white leading-snug">{card.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{card.subtitle}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {card.isWallet ? (
                    <span className={`text-lg font-black ${card.lightText}`}>{formatCurrency(count)}</span>
                  ) : (
                    <span className={`text-xl font-black ${card.lightText}`}>{count}</span>
                  )}
                  {badge > 0 && <span className="bg-neon text-white text-[9px] font-black h-5 w-5 rounded-full flex items-center justify-center">{badge}</span>}
                  <HiChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition-colors" />
                </div>
              </button>
            );
          })}
        </div>

        <button onClick={handleLogout} className="w-full mt-1 flex items-center justify-center gap-2 glass border border-red-500/20 text-red-400 font-bold py-3 px-4 rounded-2xl hover:bg-red-500/10 hover:border-red-500/30 active:scale-[0.98] transition-all duration-200 cursor-pointer">
          <HiOutlineLogout className="w-4 h-4" />
          <span className="text-sm">Sign Out</span>
        </button>
      </div>
    </div>
  );
}
