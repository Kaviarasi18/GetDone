import React from "react";
import { 
  User, 
  Bell, 
  Shield, 
  Database, 
  Globe, 
  Mail,
  Save
} from "lucide-react";
import { useAuth } from "../context/Usercontext";

const SettingSection = ({ title, description, icon: Icon, children }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
    <div className="flex items-start justify-between mb-6">
      <div className="flex items-center space-x-4">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
      </div>
      <button className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors">
        <Save className="w-3.5 h-3.5" />
        <span>Save</span>
      </button>
    </div>
    <div className="space-y-4">
      {children}
    </div>
  </div>
);

export default function Settings() {
  const { profile } = useAuth();

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Settings</h1>
        <p className="text-slate-500">Configure your admin account and platform preferences.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <SettingSection 
          title="Account Information" 
          description="Update your personal details and public profile." 
          icon={User}
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
              <input type="text" defaultValue={profile?.full_name} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <input type="email" defaultValue={profile?.email} disabled className="w-full px-4 py-2 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 outline-none cursor-not-allowed" />
            </div>
          </div>
        </SettingSection>

        <SettingSection 
          title="Notifications" 
          description="Manage how you receive updates and alerts." 
          icon={Bell}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-semibold text-slate-700">Email Notifications</span>
              </div>
              <input type="checkbox" defaultChecked className="w-10 h-5 rounded-full bg-slate-300 appearance-none cursor-pointer checked:bg-indigo-600 relative transition-colors before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white before:rounded-full before:top-0.5 before:left-0.5 checked:before:left-5.5 before:transition-all" />
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="flex items-center space-x-3">
                <Bell className="w-4 h-4 text-slate-400" />
                <span className="text-xs font-semibold text-slate-700">System Alerts</span>
              </div>
              <input type="checkbox" defaultChecked className="w-10 h-5 rounded-full bg-slate-300 appearance-none cursor-pointer checked:bg-indigo-600 relative transition-colors before:content-[''] before:absolute before:w-4 before:h-4 before:bg-white before:rounded-full before:top-0.5 before:left-0.5 checked:before:left-5.5 before:transition-all" />
            </div>
          </div>
        </SettingSection>

        <SettingSection 
          title="Security" 
          description="Protect your account and platform data." 
          icon={Shield}
        >
          <button className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-black transition-colors">
            Change Password
          </button>
          <button className="w-full py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50 transition-colors">
            Enable Two-Factor Authentication
          </button>
        </SettingSection>

        <SettingSection 
          title="Platform Config" 
          description="General platform behavior and global variables." 
          icon={Globe}
        >
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Service Fee (%)</label>
              <input type="number" defaultValue="5" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Platform Status</label>
              <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                <option>Maintenance Mode Off</option>
                <option>Maintenance Mode On</option>
              </select>
            </div>
          </div>
        </SettingSection>
      </div>

      <div className="bg-rose-50 border border-rose-100 p-6 rounded-2xl flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-rose-100 text-rose-600 rounded-xl">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-rose-900">Danger Zone</h3>
            <p className="text-xs text-rose-500">Actions here are irreversible. Be careful.</p>
          </div>
        </div>
        <button className="px-6 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 transition-colors">
          Purge Cache
        </button>
      </div>
    </div>
  );
}
