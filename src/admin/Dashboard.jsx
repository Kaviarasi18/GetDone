import React, { useEffect, useState } from "react";
import {
  Users,
  UserRound,
  Briefcase,
  FileText,
  CheckCircle,
  Clock,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  MoreHorizontal
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie
} from "recharts";
import { supabase } from "../supabaseClient";

const StatCard = ({ title, value, icon: Icon, color, trend, trendValue }) => (
  <div className="group bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 animate-fade-in stat-card-gradient">
    <div className="flex items-center justify-between mb-4">
      <Icon
        className={`w-8 h-8 ${color.replace("bg-", "text-")} group-hover:scale-110 transition-transform duration-300`} />
      {trendValue && (
        <div className={`flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${trend === 'up' ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>
          {trend === 'up' ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
          {trendValue}%
        </div>
      )}
    </div>
    <div>
      <h3 className="text-slate-500 text-sm font-semibold tracking-tight uppercase">{title}</h3>
      <div className="flex items-baseline space-x-2 mt-1">
        <p className="text-3xl font-extrabold text-slate-900 tracking-tight">{value}</p>
        <span className="text-[10px] text-slate-400 font-medium">vs last month</span>
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalWorkers: 0,
    totalHirers: 0,
    totalJobs: 0,
    totalApplications: 0,
    completedJobs: 0,
    pendingJobs: 0
  });
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState([]);

  const [activities, setActivities] = useState([]);

  useEffect(() => {
    async function fetchStatsAndActivity() {
      try {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const [
          resProfiles,
          resActiveJobs,
          resTotalJobs,
          resApps,
          resRatings,
          resRecentProfiles,
          resRecentJobs,
          resRecentApps,
          resChartJobs
        ] = await Promise.all([
          supabase.from("profiles").select("*", { count: "exact", head: true }),
          supabase.from("jobs").select("*", { count: "exact", head: true }).neq("status", "closed"),
          supabase.from("jobs").select("*", { count: "exact", head: true }),
          supabase.from("applications").select("*", { count: "exact", head: true }),
          supabase.from("ratings").select("*", { count: "exact", head: true }),
          supabase.from("profiles").select("full_name, created_at").order("created_at", { ascending: false }).limit(3),
          supabase.from("jobs").select("title, createdat").order("createdat", { ascending: false }).limit(3),
          supabase.from("applications").select("id, created_at").order("created_at", { ascending: false }).limit(3),
          supabase.from("jobs").select("createdat").gte("createdat", sevenDaysAgo.toISOString())
        ]);

        const getCount = (res) => (res && !res.error && res.count !== undefined) ? res.count : 0;

        setStats({
          totalUsers: getCount(resProfiles),
          pendingJobs: getCount(resActiveJobs),
          totalJobs: getCount(resTotalJobs),
          totalApplications: getCount(resApps),
          totalRatings: getCount(resRatings)
        });

        // Process Chart Data (Last 7 Days)
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          last7Days.push({
            name: days[d.getDay()],
            dateStr: d.toDateString(),
            jobs: 0
          });
        }

        (resChartJobs.data || []).forEach(job => {
          const jobDate = new Date(job.createdat).toDateString();
          const dayObj = last7Days.find(d => d.dateStr === jobDate);
          if (dayObj) dayObj.jobs++;
        });
        setChartData(last7Days);

        // Process Activities
        const profileActs = (resRecentProfiles.data || []).map(u => ({
          type: 'user',
          text: `New user: ${u.full_name || 'Anonymous'}`,
          time: new Date(u.created_at),
          icon: UserRound,
          color: 'text-indigo-600'
        }));

        const jobActs = (resRecentJobs.data || []).map(j => ({
          type: 'job',
          text: `Job posted: ${j.title}`,
          time: new Date(j.createdat),
          icon: Briefcase,
          color: 'text-emerald-600'
        }));

        const appActs = (resRecentApps.data || []).map(a => ({
          type: 'app',
          text: `New application received`,
          time: new Date(a.created_at),
          icon: FileText,
          color: 'text-blue-600'
        }));

        const merged = [...profileActs, ...jobActs, ...appActs]
          .sort((a, b) => b.time - a.time)
          .slice(0, 5);

        setActivities(merged);

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchStatsAndActivity();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white h-40 rounded-3xl border border-slate-200"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Overview</h1>
          <p className="text-slate-500 font-medium mt-1 uppercase text-xs tracking-widest">Real-time platform insights</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon={Users}
          color="bg-indigo-600"
          trend="up"
          trendValue={12.5}
        />
        <StatCard
          title="Active Jobs"
          value={stats.pendingJobs}
          icon={Briefcase}
          color="bg-emerald-600"
          trend="up"
          trendValue={8.2}
        />
        <StatCard
          title="Total Jobs"
          value={stats.totalJobs}
          icon={TrendingUp}
          color="bg-orange-600"
          trend="up"
          trendValue={15.0}
        />
        <StatCard
          title="Applications"
          value={stats.totalApplications}
          icon={FileText}
          color="bg-blue-600"
          trend="down"
          trendValue={2.4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-sm animate-fade-in group">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Platform Growth</h3>
              <p className="text-slate-400 text-sm font-medium">Daily activity across the network</p>
            </div>
          </div>

          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorJobs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} dy={15} />
                <YAxis axisLine={false} tickLine={false} dx={-10} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '16px',
                    border: 'none',
                    boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)',
                    padding: '12px 16px'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="jobs"
                  stroke="#4f46e5"
                  strokeWidth={4}
                  fillOpacity={1}
                  fill="url(#colorJobs)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">




      </div>
    </div>
  );
}
