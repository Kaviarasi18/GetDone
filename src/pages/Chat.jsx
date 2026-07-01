import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/Usercontext";
import {
  getConversations,
  getWorkerConversations,
  getEmployerConversations,
  getMessages,
  sendMessage,
  markMessagesAsSeen,
} from "../server/Chatserver";
import {
  ArrowLeftIcon,
  PaperAirplaneIcon,
  EllipsisVerticalIcon,
} from "@heroicons/react/24/solid";
import {
  ChatBubbleLeftRightIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";

export default function Chat({ mode }) {
  const { user } = useAuth();
  const CURRENT_USER_ID = user?.id;
  const { conversationId } = useParams();
  const navigate = useNavigate();

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  
  const [isTyping, setIsTyping] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  
  const [partner, setPartner] = useState({
    name: "Chat Partner",
    avatar: null,
    jobTitle: "",
  });

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const channelRef = useRef(null);

  const loadConversations = async () => {
    if (!CURRENT_USER_ID) return;
    try {
      let data;
      if (mode === "worker") {
        data = await getWorkerConversations(CURRENT_USER_ID);
      } else if (mode === "employer") {
        data = await getEmployerConversations(CURRENT_USER_ID);
      } else {
        data = await getConversations(CURRENT_USER_ID);
      }
      setConversations(data || []);
    } catch (err) {
      console.error("Error loading conversations:", err);
    } finally {
      setLoadingConvs(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, [CURRENT_USER_ID, mode]);

  useEffect(() => {
    if (!conversationId || !CURRENT_USER_ID) {
      setMessages([]);
      return;
    }

    const loadMessagesData = async () => {
      setLoadingMsgs(true);
      try {
        await markMessagesAsSeen(conversationId, CURRENT_USER_ID);
        const msgs = await getMessages(conversationId);
        setMessages(msgs || []);
        loadConversations();
      } catch (err) {
        console.error("Error loading messages:", err);
      } finally {
        setLoadingMsgs(false);
      }
    };

    loadMessagesData();
  }, [conversationId, CURRENT_USER_ID]);

  useEffect(() => {
    if (!conversationId || conversations.length === 0) return;
    const activeConv = conversations.find((c) => c.id === conversationId);
    if (activeConv) {
      const isWorker = activeConv.worker_id === CURRENT_USER_ID;
      const otherUser = isWorker ? activeConv.employer : activeConv.worker;
      setPartner({
        name: otherUser?.full_name || "Unknown",
        avatar: otherUser?.avatar_url || null,
        jobTitle: activeConv.jobs?.title || "Gig Details",
      });
    }
  }, [conversationId, conversations, CURRENT_USER_ID]);

  useEffect(() => {
    if (!CURRENT_USER_ID) return;

    const messagesChannel = supabase
      .channel("messages-realtime-room")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, async (payload) => {
        const newMsg = payload.new;
        if (newMsg.conversation_id === conversationId) {
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
          if (newMsg.sender_id !== CURRENT_USER_ID) {
            await markMessagesAsSeen(conversationId, CURRENT_USER_ID);
          }
        }
        loadConversations();
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "messages" }, (payload) => {
        const updatedMsg = payload.new;
        if (updatedMsg.conversation_id === conversationId) {
          setMessages((prev) => prev.map((m) => (m.id === updatedMsg.id ? updatedMsg : m)));
        }
      })
      .subscribe();

    const conversationsChannel = supabase
      .channel("conversations-realtime-room")
      .on("postgres_changes", { event: "*", schema: "public", table: "conversations" }, () => {
        loadConversations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(conversationsChannel);
    };
  }, [conversationId, CURRENT_USER_ID]);

  useEffect(() => {
    if (!conversationId || !CURRENT_USER_ID) return;
    const typingChannel = supabase.channel(`typing-${conversationId}`);
    typingChannel
      .on("broadcast", { event: "typing" }, ({ payload }) => {
        if (payload.userId !== CURRENT_USER_ID) {
          setPartnerTyping(payload.typing);
        }
      })
      .subscribe();
    channelRef.current = typingChannel;
    return () => {
      supabase.removeChannel(typingChannel);
    };
  }, [conversationId, CURRENT_USER_ID]);

  const handleTyping = () => {
    if (!channelRef.current) return;
    if (!isTyping) {
      setIsTyping(true);
      channelRef.current.send({
        type: "broadcast",
        event: "typing",
        payload: { userId: CURRENT_USER_ID, typing: true },
      });
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      channelRef.current?.send({
        type: "broadcast",
        event: "typing",
        payload: { userId: CURRENT_USER_ID, typing: false },
      });
    }, 2000);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, partnerTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !conversationId) return;
    const messageText = text;
    setText("");
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    setIsTyping(false);
    channelRef.current?.send({ type: "broadcast", event: "typing", payload: { userId: CURRENT_USER_ID, typing: false } });
    try {
      await sendMessage(conversationId, CURRENT_USER_ID, messageText);
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  const groupMessagesByDate = (msgs) => {
    const groups = {};
    msgs.forEach((msg) => {
      const dateStr = new Date(msg.created_at).toDateString();
      if (!groups[dateStr]) groups[dateStr] = [];
      groups[dateStr].push(msg);
    });
    return groups;
  };

  const formatGroupHeader = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  };

  const formatMessageTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name.split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase();
  };

  const messageGroups = groupMessagesByDate(messages);

  return (
    <div className="flex flex-1 w-full overflow-hidden bg-transparent">
      {/* 1. LEFT CONVERSATION LIST PANEL */}
      <div
        className={`w-full md:w-80 border-r border-white/5 flex flex-col shrink-0 bg-deep-black/20 ${
          conversationId ? "hidden md:flex" : "flex"
        }`}
      >
        <div className="px-5 py-6 border-b border-white/5">
          <h2 className="text-xl font-extrabold text-white tracking-tight">
            <span className="gradient-text">
              {mode === "worker" ? "Worker Messages" : mode === "employer" ? "Hirer Messages" : "Messages"}
            </span>
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar">
          {loadingConvs ? (
            <div className="flex justify-center items-center h-40">
              <div className="w-6 h-6 border-2 border-electric border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-10 text-center text-slate-500 text-xs font-medium">
              No conversations found.
            </div>
          ) : (
            conversations.map((conv) => {
              const isWorker = conv.worker_id === CURRENT_USER_ID;
              const otherUser = isWorker ? conv.employer : conv.worker;
              const unreadBadge = isWorker ? conv.unread_count_worker : conv.unread_count_employer;
              const isSelected = conv.id === conversationId;

              return (
                <div
                  key={conv.id}
                  onClick={() => {
                    const basePath = mode === "worker" ? "/account/worker-messages" : mode === "employer" ? "/account/hirer-messages" : "/account/chat";
                    navigate(`${basePath}/${conv.id}`);
                  }}
                  className={`flex items-start gap-4 p-5 cursor-pointer transition-all duration-200 border-l-4 border-transparent ${
                    isSelected ? "bg-electric/10 border-electric/80" : "hover:bg-white/5"
                  }`}
                >
                  <div className="relative shrink-0">
                    {otherUser?.avatar_url ? (
                      <img
                        src={otherUser.avatar_url}
                        alt={otherUser.full_name}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white/5 shadow-lg"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-electric to-neon flex items-center justify-center text-white text-xs font-black shadow-xl">
                        {getInitials(otherUser?.full_name)}
                      </div>
                    )}
                    {unreadBadge > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 bg-neon text-white text-[9px] font-black h-5 w-5 rounded-full flex items-center justify-center ring-2 ring-midnight shadow-lg">
                        {unreadBadge}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <h4 className="text-sm font-bold text-white truncate">
                        {otherUser?.full_name || "Unknown"}
                      </h4>
                      {conv.last_message_at && (
                        <span className="text-[10px] text-slate-500 font-bold opacity-60">
                          {new Date(conv.last_message_at).toLocaleDateString() === new Date().toLocaleDateString()
                            ? new Date(conv.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                            : new Date(conv.last_message_at).toLocaleDateString([], { month: 'short', day: 'numeric' })
                          }
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1 opacity-70">
                      {conv.jobs?.title || "Gig details"}
                    </p>
                    <p className={`text-[12px] truncate ${unreadBadge > 0 ? "text-white font-black" : "text-slate-500 font-medium"}`}>
                      {conv.last_message || "No messages yet"}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. RIGHT ACTIVE CHAT PANEL */}
      <div
        className={`flex-1 flex flex-col bg-deep-black/30 backdrop-blur-3xl ${
          !conversationId ? "hidden md:flex" : "flex"
        }`}
      >
        {conversationId ? (
          <>
            <header className="flex items-center justify-between px-6 py-5 border-b border-white/5 shrink-0 z-10 glass">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => {
                    const basePath = mode === "worker" ? "/account/worker-messages" : mode === "employer" ? "/account/hirer-messages" : "/account/chat";
                    navigate(basePath);
                  }}
                  className="p-2 rounded-xl text-slate-400 hover:bg-white/10 hover:text-white transition-all md:hidden border border-white/5 cursor-pointer"
                >
                  <ArrowLeftIcon className="w-5 h-5" />
                </button>

                <div className="relative">
                  {partner.avatar ? (
                    <img
                      src={partner.avatar}
                      alt={partner.name}
                      className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white/10 shadow-2xl"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-electric to-neon flex items-center justify-center text-white text-base font-black shadow-2xl">
                      {getInitials(partner.name)}
                    </div>
                  )}
                </div>

                <div className="flex flex-col min-w-0">
                  <h2 className="text-base font-black text-white leading-tight truncate">
                    {partner.name}
                  </h2>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-[11px] text-slate-500 font-bold truncate">
                      {partner.jobTitle}
                    </p>
                    <span className="w-1 h-1 rounded-full bg-slate-600" />
                    <span className="text-[10px] text-electric font-bold uppercase tracking-widest">Active Chat</span>
                  </div>
                </div>
              </div>

              <button className="p-2.5 text-slate-500 hover:text-white rounded-xl hover:bg-white/5 transition border border-transparent hover:border-white/10 cursor-pointer">
                <EllipsisVerticalIcon className="w-5 h-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
              {loadingMsgs ? (
                <div className="flex flex-col items-center justify-center h-full space-y-6">
                  <div className="w-10 h-10 border-4 border-electric border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-sm text-slate-500 font-bold uppercase tracking-widest">Securing Connection...</p>
                </div>
              ) : Object.keys(messageGroups).length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-10 space-y-4">
                  <div className="w-20 h-20 bg-electric/10 text-electric rounded-3xl flex items-center justify-center shadow-2xl border border-electric/20 animate-pulseGlow">
                    <ChatBubbleLeftRightIcon className="w-10 h-10" />
                  </div>
                  <h3 className="font-black text-white text-lg">Initiate Contact</h3>
                  <p className="text-xs text-slate-400 max-w-[280px] leading-relaxed font-medium">
                    Break the ice! Send a message to {partner.name} to start your collaboration on <span className="text-electric">"{partner.jobTitle}"</span>.
                  </p>
                </div>
              ) : (
                Object.keys(messageGroups).map((dateKey) => (
                  <div key={dateKey} className="space-y-6">
                    <div className="flex justify-center my-8 sticky top-0 z-0">
                      <span className="glass-strong border border-white/5 text-slate-400 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-2xl">
                        {formatGroupHeader(dateKey)}
                      </span>
                    </div>

                    {messageGroups[dateKey].map((msg) => {
                      const isMine = msg.sender_id === CURRENT_USER_ID;
                      return (
                        <div key={msg.id} className={`flex flex-col ${isMine ? "items-end" : "items-start"} w-full group animate-fadeIn`}>
                          <div
                            className={`relative max-w-[75%] px-5 py-3 text-sm shadow-2xl transition-all duration-300 ${isMine ? "chat-bubble-mine" : "chat-bubble-other glass"}`}
                          >
                            <p className="leading-relaxed break-words whitespace-pre-wrap font-medium">
                              {msg.message}
                            </p>
                          </div>
                          
                          <div className={`flex items-center gap-1.5 mt-2 mx-2 text-[10px] ${isMine ? "flex-row-reverse" : "flex-row"}`}>
                            <span className="text-slate-500 font-bold opacity-60">{formatMessageTime(msg.created_at)}</span>
                            {isMine && (
                              <CheckIcon className={`w-3.5 h-3.5 ${msg.is_seen ? "text-electric font-black" : "text-slate-600 opacity-40"}`} />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))
              )}

              {partnerTyping && (
                <div className="flex flex-col items-start w-full animate-fadeIn">
                  <div className="flex items-center space-x-1.5 glass-strong border border-white/5 px-5 py-3.5 rounded-[22px] rounded-bl-none shadow-2xl">
                    <div className="w-1.5 h-1.5 bg-electric rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-1.5 h-1.5 bg-electric/60 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-1.5 h-1.5 bg-electric/30 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <footer className="p-4 bg-deep-black shadow-2xl shrink-0 border-t border-white/5">
              <form onSubmit={handleSend} className="flex items-center space-x-3 max-w-5xl mx-auto">
                <div className="flex-1 relative group">
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => { setText(e.target.value); handleTyping(); }}
                    placeholder={`Message ${partner.name}...`}
                    className="input-field pr-12 text-sm md:text-base h-12 md:h-14 font-medium"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center opacity-0 group-focus-within:opacity-100 transition-opacity">
                    <span className="text-[10px] font-black text-electric uppercase tracking-tighter">Enter to send</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!text.trim()}
                  className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-electric to-blue-700 hover:scale-105 active:scale-95 text-white rounded-2xl transition-all duration-300 shadow-xl shadow-electric/20 flex items-center justify-center disabled:opacity-30 disabled:hover:scale-100 cursor-pointer border border-white/10 group"
                >
                  <PaperAirplaneIcon className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </button>
              </form>
            </footer>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-10 bg-midnight/30">
            <div className="w-24 h-24 bg-white/5 border border-white/10 text-electric rounded-[32px] flex items-center justify-center shadow-2xl mb-8 animate-float">
              <ChatBubbleLeftRightIcon className="w-12 h-12" />
            </div>
            <h3 className="font-extrabold text-white text-2xl tracking-tight mb-3">Secure Communication</h3>
            <p className="text-sm text-slate-500 max-w-sm leading-relaxed font-medium">
              Select a {mode === "worker" ? "Employer" : "Worker"} from the sidebar to review professional engagement details and begin messaging.
            </p>
            <div className="mt-10 flex items-center gap-3">
              <div className="h-1 w-1 rounded-full bg-electric animate-pulse" />
              <p className="text-[11px] font-black text-slate-600 uppercase tracking-widest">End-to-End Encrypted</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}