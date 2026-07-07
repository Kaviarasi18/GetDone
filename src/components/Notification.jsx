import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/Usercontext";
import { BellIcon, CheckCircleIcon, XCircleIcon, ChatBubbleLeftRightIcon, BriefcaseIcon, CheckIcon, LockClosedIcon } from "@heroicons/react/24/solid";
import { BellSlashIcon } from "@heroicons/react/24/outline";

const TYPE_CONFIG = {
  application_received: { icon: BriefcaseIcon, bg: "bg-violet-500/10", text: "text-violet-400", label: "Application Received" },
  worker_accepted: { icon: CheckCircleIcon, bg: "bg-emerald-500/10", text: "text-emerald-400", label: "Application Accepted" },
  worker_rejected: { icon: XCircleIcon, bg: "bg-red-500/10", text: "text-red-400", label: "Application Rejected" },
  new_message: { icon: ChatBubbleLeftRightIcon, bg: "bg-electric/10", text: "text-electric", label: "New Message" },
  job_closed: { icon: LockClosedIcon, bg: "bg-orange-500/10", text: "text-orange-400", label: "Job Closed" },
  payment_received: { icon: CheckCircleIcon, bg: "bg-emerald-500/10", text: "text-emerald-400", label: "Payment Received" },
  wallet_deposit: { icon: CheckCircleIcon, bg: "bg-emerald-500/10", text: "text-emerald-400", label: "Wallet Deposit" },
};
const DEFAULT_CONFIG = { icon: BellIcon, bg: "bg-white/5", text: "text-slate-400", label: "Notification" };

function timeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function Notification() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [senderNames, setSenderNames] = useState({});

  const fetchSenderNames = async (notifs) => {
    const messageNotifs = notifs.filter((n) => n.type === "new_message" && n.reference_id);
    const convIds = [...new Set(messageNotifs.map((n) => n.reference_id))];
    if (convIds.length === 0) return;
    const { data: conversations } = await supabase.from("conversations").select(`id, worker:profiles!worker_id(id, full_name), employer:profiles!employer_id(id, full_name)`).in("id", convIds);
    if (conversations) {
      const map = {};
      conversations.forEach((conv) => { const isCurrentUserWorker = conv.worker?.id === user.id; const sender = isCurrentUserWorker ? conv.employer : conv.worker; map[conv.id] = sender?.full_name || null; });
      setSenderNames(map);
    }
  };

  const fetchNotifications = async () => {
    if (!user?.id) return;
    try {
      const { data } = await supabase.from("notifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
      setNotifications(data || []);
      fetchSenderNames(data || []);
    } catch (err) { console.error("Error fetching notifications:", err); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchNotifications();
    if (user?.id) {
      supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false).then(() => { setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true }))); });
    }
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    const channel = supabase.channel("notifications-realtime").on("postgres_changes", { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` }, () => fetchNotifications()).subscribe();
    return () => supabase.removeChannel(channel);
  }, [user]);

  const markAsRead = async (id) => {
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  const markAllAsRead = async () => {
    if (!user?.id) return;
    await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false);
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const handleClick = async (notif) => {
    if (!notif.is_read) await markAsRead(notif.id);
    if (notif.type === "new_message" && notif.reference_id) navigate(`/account/chat/${notif.reference_id}`);
    else if ((notif.type === "worker_accepted" || notif.type === "worker_rejected" || notif.type === "job_closed") && notif.reference_id) navigate("/account/application");
    else if (notif.type === "application_received" && notif.reference_id) navigate("/account/posted-jobs");
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-7 h-7 border-2 border-electric border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-6 py-4 border-b border-white/10 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-electric/10 text-electric flex items-center justify-center border border-white/10">
            <BellIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">Notifications</h1>
            <p className="text-[11px] text-slate-400">{unreadCount > 0 ? `${unreadCount} unread` : "All caught up!"}</p>
          </div>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="flex items-center gap-1.5 text-xs font-semibold text-electric hover:text-blue-400 bg-electric/10 hover:bg-electric/20 px-3 py-1.5 rounded-xl transition cursor-pointer border border-electric/20">
            <CheckIcon className="w-3.5 h-3.5" /> Mark all read
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-24 md:pb-4 space-y-2">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-16 space-y-3">
            <div className="w-14 h-14 rounded-2xl glass flex items-center justify-center border border-white/10">
              <BellSlashIcon className="w-7 h-7 text-slate-500" />
            </div>
            <p className="font-semibold text-slate-300 text-sm">No notifications yet</p>
            <p className="text-xs text-slate-500 max-w-xs">You'll see updates here when someone applies to your job, accepts your application, or sends you a message.</p>
          </div>
        ) : (
          notifications.map((notif) => {
            const config = TYPE_CONFIG[notif.type] || DEFAULT_CONFIG;
            const Icon = config.icon;
            const isUnread = !notif.is_read;
            return (
              <div key={notif.id} onClick={() => handleClick(notif)} className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-all duration-150 ${isUnread ? "glass border-electric/20 hover:border-electric/30" : "glass-light border-white/5 hover:glass"}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${config.bg}`}><Icon className={`w-4.5 h-4.5 ${config.text}`} /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2 mb-0.5">
                    <span className={`text-[10px] font-bold uppercase tracking-wide ${config.text}`}>{config.label}</span>
                    <span className="text-[10px] text-slate-500 shrink-0">{timeAgo(notif.created_at)}</span>
                  </div>
                  <p className={`text-sm font-semibold truncate ${isUnread ? "text-white" : "text-slate-400"}`}>
                    {notif.type === "new_message" && senderNames[notif.reference_id] ? `${senderNames[notif.reference_id]} sent a message` : notif.title}
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed mt-0.5 line-clamp-2">{notif.message}</p>
                </div>
                {isUnread && <div className="w-2 h-2 bg-electric rounded-full shrink-0 mt-1.5" />}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
