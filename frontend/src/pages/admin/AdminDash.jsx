import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Users, Stethoscope, Clock, ShieldCheck, DollarSign, Star, AlertCircle, ArrowRight } from 'lucide-react';
import Spinner from '../../components/common/Spinner';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const AdminDash = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Mock analytics data for Recharts revenue growth trends
  const chartData = [
    { date: 'May 23', revenue: 1200, consults: 24 },
    { date: 'May 24', revenue: 2100, consults: 42 },
    { date: 'May 25', revenue: 1800, consults: 36 },
    { date: 'May 26', revenue: 2900, consults: 58 },
    { date: 'May 27', revenue: 3500, consults: 70 },
    { date: 'May 28', revenue: 4200, consults: 84 },
    { date: 'May 29', revenue: 5600, consults: 112 },
  ];

  useEffect(() => {
    fetchAdminStats();
  }, []);

  const fetchAdminStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      if (res.success) {
        setStats(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch admin stats:", err);
      toast.error("Failed to load admin dashboard statistics");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="py-24"><Spinner text="Compiling administrator KPIs..." /></div>;
  }

  if (!stats) return null;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Administration Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Global telemedicine control panel, doctors approvals, and revenue analytics</p>
      </div>

      {/* Pending Approvals Warning Banner */}
      {stats.pending_approvals > 0 && (
        <div className="bg-sky-500/10 border border-sky-500/20 rounded-2xl p-5 flex items-center justify-between gap-4 animate-pulse">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-sky-400 shrink-0" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-sky-400">Doctor Profile Approvals Pending ({stats.pending_approvals})</h4>
              <p className="text-slate-400 text-xs">
                There are qualified doctor applications waiting for credential audits and approvals. Approved profiles appear immediately on patient booking directory screens.
              </p>
            </div>
          </div>
          <Link
            to="/admin/doctors"
            className="flex items-center gap-1 px-4 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-500 rounded-xl shrink-0"
          >
            Review Now <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* KPI Dashboard Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Users */}
        <div className="glass-card rounded-2xl p-6 border border-slate-900 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Registered Users</span>
            <span className="block text-2xl font-extrabold text-white">{stats.total_users}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Doctors */}
        <div className="glass-card rounded-2xl p-6 border border-slate-900 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Registered Doctors</span>
            <span className="block text-2xl font-extrabold text-white">{stats.total_doctors}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Stethoscope className="w-6 h-6" />
          </div>
        </div>

        {/* Appointments Today */}
        <div className="glass-card rounded-2xl p-6 border border-slate-900 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Consultations Today</span>
            <span className="block text-2xl font-extrabold text-white">{stats.appointments_today}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Total Revenue */}
        <div className="glass-card rounded-2xl p-6 border border-slate-900 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Revenue</span>
            <span className="block text-2xl font-extrabold text-sky-400">${stats.total_revenue.toFixed(2)}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recharts Area Growth Chart */}
        <div className="glass-card rounded-2xl p-8 border border-slate-900 lg:col-span-2 space-y-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4.5 h-4.5 text-sky-400" /> CareConnect Revenue Trends & Consultations
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">Aggregated platform analytics showing steady billing metrics</p>
          </div>

          <div className="w-full h-64 pt-4 text-xs font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#0284c7" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Administration Quick Shortcuts links */}
        <div className="glass-card rounded-2xl p-8 border border-slate-900 space-y-6">
          <h3 className="text-base font-bold text-white pb-4 border-b border-slate-800/80">Administrative Portal Shortcuts</h3>
          
          <div className="flex flex-col gap-4">
            <Link
              to="/admin/doctors"
              className="p-4 bg-slate-950/40 hover:bg-sky-500/10 border border-slate-900 hover:border-sky-500/25 rounded-xl flex items-center justify-between group transition-all"
            >
              <div className="space-y-0.5">
                <span className="block text-sm font-bold text-slate-200 group-hover:text-white">Doctor Approvals</span>
                <span className="block text-[10px] text-slate-500 font-medium">Verify credentials & approve doctors profiles</span>
              </div>
              <ArrowRight className="w-5 h-5 text-slate-600 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all" />
            </Link>

            <Link
              to="/admin/users"
              className="p-4 bg-slate-950/40 hover:bg-sky-500/10 border border-slate-900 hover:border-sky-500/25 rounded-xl flex items-center justify-between group transition-all"
            >
              <div className="space-y-0.5">
                <span className="block text-sm font-bold text-slate-200 group-hover:text-white">User Base Management</span>
                <span className="block text-[10px] text-slate-500 font-medium">Browse patients and soft-deactivate records</span>
              </div>
              <ArrowRight className="w-5 h-5 text-slate-600 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all" />
            </Link>

            <div className="bg-slate-950/20 border border-slate-900/60 rounded-xl p-4 text-[10px] text-slate-500 leading-relaxed">
              * Attention Admin: To register custom clinic categories, send a POST request with the specialisation name and icon name using the `/admin/specialisations` endpoint inside postman or using curl scripts.
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default AdminDash;
