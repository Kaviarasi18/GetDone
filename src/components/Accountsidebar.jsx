import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ClipboardDocumentListIcon, BellIcon, ArrowRightOnRectangleIcon, ChatBubbleLeftRightIcon, BriefcaseIcon, BookmarkIcon, UserIcon, WalletIcon } from "@heroicons/react/24/outline";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/Usercontext";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [unreadWorkerMessages, setUnreadWorkerMessages] = useState(0);
  const [unreadEmployerMessages, setUnreadEmployerMessages] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + "/");

  const btnClass = (active) =>
    `flex items-center justify-between px-4 py-3 rounded-xl transition-all w-full text-left cursor-pointer ${
      active ? "bg-electric/10 text-electric font-semibold border border-electric/20" : "text-slate-300 hover:bg-white/5 hover:text-white border border-transparent"
    }`;

  const handleLogout = async () => { await supabase.auth.signOut(); navigate("/login"); };

  useEffect(() => {
    if (!user?.id) return;
    const fetchUnreadMessages = async () => {
      try {
        const { data } = await supabase.from("conversations").select("worker_id, employer_id, unread_count_worker, unread_count_employer").or(`worker_id.eq.${user.id},employer_id.eq.${user.id}`);
        let workerTotal = 0;
        let employerTotal = 0;
        data?.forEach((conv) => { 
          if (conv.worker_id === user.id) workerTotal += conv.unread_count_worker || 0; 
          if (conv.employer_id === user.id) employerTotal += conv.unread_count_employer || 0; 
        });
        setUnreadWorkerMessages(workerTotal);
        setUnreadEmployerMessages(employerTotal);
      } catch (err) { console.error("Error fetching unread messages:", err); }
    };
    fetchUnreadMessages();
    const channel = supabase.channel("sidebar-unread-messages")
      .on("postgres_changes", { event: "*", schema: "public", table: "conversations", filter: `worker_id=eq.${user.id}` }, fetchUnreadMessages)
      .on("postgres_changes", { event: "*", schema: "public", table: "conversations", filter: `employer_id=eq.${user.id}` }, fetchUnreadMessages)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    const fetchUnreadNotifications = async () => {
      try {
        const { count } = await supabase.from("notifications").select("*", { count: "exact", head: true }).eq("user_id", user.id).eq("is_read", false);
        setUnreadNotifications(count || 0);
      } catch (err) { console.error("Error fetching unread notifications:", err); }
    };
    fetchUnreadNotifications();
    const notifChannel = supabase.channel("sidebar-unread-notifications")
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` }, fetchUnreadNotifications)
      .subscribe();
    return () => { supabase.removeChannel(notifChannel); };
  }, [user]);

  const menuItems = [
    { icon: WalletIcon, label: "Wallet", path: "/account/wallet" },
    { icon: ClipboardDocumentListIcon, label: "Applications", path: "/account/application" },
    { icon: BriefcaseIcon, label: "My Posted Jobs", path: "/account/posted-jobs" },
    { icon: BookmarkIcon, label: "Saved Jobs", path: "/account/saved-jobs" },
    { icon: ChatBubbleLeftRightIcon, label: "Worker Chat", path: "/account/worker-messages", badge: unreadWorkerMessages },
    { icon: ChatBubbleLeftRightIcon, label: "Hirer Chat", path: "/account/hirer-messages", badge: unreadEmployerMessages },
    { icon: BellIcon, label: "Notifications", path: "/account/notification", badge: unreadNotifications, markRead: true },
    { icon: UserIcon, label: "View Profile", path: "/profile" },
  ];

  return (
    <aside className="glass rounded-2xl p-4 h-full flex flex-col overflow-hidden border border-white/10">
      <div className="space-y-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <button key={item.path} onClick={() => { if (item.markRead && user?.id) { supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false).then(); } navigate(item.path); }} className={btnClass(active)}>
              <div className="flex items-center gap-3">
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </div>
              {item.badge > 0 && (
                <span className="bg-neon text-white text-xs font-bold px-2 py-0.5 rounded-full min-w-5 text-center">{item.badge}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-auto pt-4 border-t border-white/10">
        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl w-full text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all cursor-pointer border border-transparent hover:border-red-500/20">
          <ArrowRightOnRectangleIcon className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
