import React, { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from "recharts";
import { supabase } from "../supabaseClient";
import {
  TrendingUp,
  Users,
  Briefcase,
  Calendar,
  Filter
} from "lucide-react";

const COLORS = ["#4F46E5", "#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#8B5CF6"];

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    monthlyStats: [],
    topWorkers: [],
    hirerDistribution: []
  });

  useEffect(() => {
    fetchAnalytics();
  }, []);

  async function fetchAnalytics() {
    setLoading(true);
    try {
      // Fetch all needed data for calculations
      const [
        { data: jobs },
        { data: apps },
        { data: workers },
        { data: hirers }
      ] = await Promise.all([
        supabase.from("jobs").select("created_at"),
        supabase.from("applications").select("created_at"),
        supabase.from("profiles").select("full_name, rating").eq("role", "worker").order("rating", { ascending: false }).limit(6),
        supabase.from("profiles").select("full_name, jobs_posted").eq("role", "hirer").order("jobs_posted", { ascending: false }).limit(5)
      ]);

      // Process Monthly Data (Last 6 Months)
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const monthlyMap = {};

      const today = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthYear = `${months[d.getMonth()]} ${d.getFullYear() % 100}`;
        monthlyMap[monthYear] = { name: monthYear, jobs: 0, applications: 0 };
      }

      jobs?.forEach(job => {
        const d = new Date(job.created_at);
        const key = `${months[d.getMonth()]} ${d.getFullYear() % 100}`;
        if (monthlyMap[key]) monthlyMap[key].jobs++;
      });

      apps?.forEach(app => {
        const d = new Date(app.created_at);
        const key = `${months[d.getMonth()]} ${d.getFullYear() % 100}`;
        if (monthlyMap[key]) monthlyMap[key].applications++;
      });

      setData({
        monthlyStats: Object.values(monthlyMap),
        topWorkers: workers?.map(w => ({ name: w.full_name, rating: w.rating || 0 })) || [],
        hirerDistribution: hirers?.map(h => ({ name: h.full_name, value: h.jobs_posted || 0 })) || []
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse p-4">
        <div className="h-8 bg-slate-100 rounded w-48 mb-8"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-80 bg-slate-50 rounded-2xl border border-slate-100"></div>
          <div className="h-80 bg-slate-50 rounded-2xl border border-slate-100"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Platform Analytics</h1>
          <p className="text-slate-500">Visual insights into platform growth and performance.</p>
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm">
          <Calendar className="w-4 h-4" />
          <span>Last 6 Months</span>
          <Filter className="w-4 h-4 ml-2" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Growth Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-900">Activity Overview</h3>
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-xs font-semibold text-indigo-600">
                <div className="w-3 h-3 bg-indigo-600 rounded-full mr-2"></div>
                Jobs
              </div>
              <div className="flex items-center text-xs font-semibold text-emerald-500">
                <div className="w-3 h-3 bg-emerald-500 rounded-full mr-2"></div>
                Applications
              </div>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyStats}>
                <defs>
                  <linearGradient id="colorJobs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94A3B8", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94A3B8", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                />
                <Area type="monotone" dataKey="jobs" stroke="#4F46E5" strokeWidth={3} fillOpacity={1} fill="url(#colorJobs)" />
                <Area type="monotone" dataKey="applications" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorApps)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Workers Chart */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-8">Top Rated Workers</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topWorkers} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E2E8F0" />
                <XAxis type="number" hide />
                <YAxis
                  dataKey="name"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#475569", fontSize: 11, fontWeight: 600 }}
                  width={100}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="rating" fill="#6366F1" radius={[0, 8, 8, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>



      </div>
    </div>
  );
}
