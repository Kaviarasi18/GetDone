import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/Usercontext";

export default function AdminRoute({ children }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-slate-600 font-medium italic">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  // Check if user is logged in AND has admin role
  if (!user || profile?.role !== "admin") {
    console.log("Access denied. User:", user?.email, "Role:", profile?.role);
    return <Navigate to="/" replace />;
  }

  return children;
}
