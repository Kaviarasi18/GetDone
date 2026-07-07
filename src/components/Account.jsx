import { Outlet, useNavigate, useLocation } from "react-router-dom";
import Sidebar from "./Accountsidebar";
import Navbar from "./Navbar";
import React, { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/Usercontext";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

export default function AccountLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const isSubPage = location.pathname !== "/account" && location.pathname !== "/account/";
  const showMobileHeader = isSubPage && !location.pathname.startsWith("/account/chat");

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Navbar />
      <div className="flex-grow max-w-7xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 gap-0 md:gap-6 p-0 md:p-6 overflow-hidden min-h-0">
        <div className="col-span-1 md:col-span-3 hidden md:block h-full overflow-hidden">
          <Sidebar />
        </div>
        <div className="col-span-1 md:col-span-9 glass rounded-none md:rounded-2xl border-0 md:border border-white/10 overflow-hidden flex flex-col h-full min-h-0">
          {showMobileHeader && (
            <div className="md:hidden flex items-center px-4 py-3 border-b border-white/10 shrink-0">
              <button onClick={() => navigate("/account")} className="flex items-center gap-2 text-slate-400 hover:text-electric font-semibold text-sm cursor-pointer select-none active:opacity-70 transition-opacity">
                <ArrowLeftIcon className="w-5 h-5 text-slate-500" />
                <span>Back to Dashboard</span>
              </button>
            </div>
          )}
          <div className="flex-1 overflow-hidden flex flex-col min-h-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
