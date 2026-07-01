import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Home, Briefcase, PlusCircle, MessageCircle, User } from "lucide-react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/Usercontext";

export default function MobileBottomNavbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    if (path === "/account") return location.pathname.startsWith("/account") && !location.pathname.startsWith("/account/chat");
    return location.pathname.startsWith(path);
  };

  useEffect(() => {
    if (!user?.id) { setUnreadMessages(0); return; }
    const fetchUnreadMessages = async () => {
      try {
        const { data } = await supabase.from("conversations").select("worker_id, employer_id, unread_count_worker, unread_count_employer").or(`worker_id.eq.${user.id},employer_id.eq.${user.id}`);
        let total = 0;
        data?.forEach((conv) => {
          if (conv.worker_id === user.id) total += conv.unread_count_worker || 0;
          else if (conv.employer_id === user.id) total += conv.unread_count_employer || 0;
        });
        setUnreadMessages(total);
      } catch (err) { console.error(err); }
    };
    fetchUnreadMessages();
    const channel = supabase.channel("mobile-unread-messages")
      .on("postgres_changes", { event: "*", schema: "public", table: "conversations", filter: `worker_id=eq.${user.id}` }, fetchUnreadMessages)
      .on("postgres_changes", { event: "*", schema: "public", table: "conversations", filter: `employer_id=eq.${user.id}` }, fetchUnreadMessages)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  useEffect(() => {
    if (!user?.id) { setUnreadNotifications(0); return; }
    const fetchUnreadNotifications = async () => {
      try {
        const { count } = await supabase.from("notifications").select("*", { count: "exact", head: true }).eq("user_id", user.id).eq("is_read", false);
        setUnreadNotifications(count || 0);
      } catch (err) { console.error(err); }
    };
    fetchUnreadNotifications();
    const notifChannel = supabase.channel("mobile-unread-notifications")
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` }, fetchUnreadNotifications)
      .subscribe();
    return () => { supabase.removeChannel(notifChannel); };
  }, [user]);

  const navItems = [
    { label: "Home", path: "/", Icon: Home },
    { label: "Find Jobs", path: "/job-find", Icon: Briefcase },
    { label: "Post Job", path: "/post-job", Icon: PlusCircle },
    { label: "Messages", path: "/account/chat", Icon: MessageCircle, badge: unreadMessages },
    { label: "Account", path: "/account", Icon: User, badge: unreadNotifications, avatar: user?.user_metadata?.avatar_url || user?.user_metadata?.picture },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-strong border-t border-white/10 pb-safe-bottom flex justify-around items-center h-16 px-2">
      {navItems.map((item) => {
        const active = isActive(item.path);
        return (
          <button key={item.label} onClick={() => navigate(item.path)} className="flex flex-col items-center justify-center flex-1 h-full py-1.5 relative cursor-pointer group">
            <div className="relative flex items-center justify-center">
              {item.avatar ? (
                <img src={item.avatar} alt="" className={`w-5 h-5 rounded-full object-cover border transition-all ${active ? "border-electric scale-105" : "border-white/20"}`} />
              ) : (
                <item.Icon className={`w-5 h-5 transition-all ${active ? "text-electric" : "text-slate-500 group-hover:text-slate-300"}`} />
              )}
              {item.badge > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-neon text-white text-[9px] font-bold h-4 min-w-4 px-1 rounded-full flex items-center justify-center border-2 border-deep-black">
                  {item.badge}
                </span>
              )}
            </div>
            <span className={`text-[10px] mt-1 font-medium transition-all ${active ? "text-electric" : "text-slate-500"}`}>
              {item.label}
            </span>
            {active && <span className="absolute top-0 w-6 h-0.5 rounded-full bg-gradient-to-r from-electric to-neon" />}
          </button>
        );
      })}
    </div>
  );
}
