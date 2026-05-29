import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Calendar, DollarSign, Activity, Star, Clock, AlertCircle, ArrowRight, ShieldCheck, RotateCw } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

const DoctorDash = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchDashboardData = async (silent = false) => {
    if (!silent) setSyncing(true);
    try {
      const res = await api.get('/doctors/dashboard');
      if (res.success) {
        setStats(res.data);
      }
      if (!silent && !loading) {
        toast.success("Portal stats synchronized!");
      }
    } catch (err) {
      console.error("Failed to load doctor dashboard stats:", err);
      if (!silent) toast.error("Failed to sync dashboard metrics");
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Auto-sync every 15 seconds in the background
    const interval = setInterval(() => {
      fetchDashboardData(true);
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="py-24"><Spinner text="Loading doctor panel metrics..." /></div>;
  }

  if (!stats) return null;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Doctor Portal</h1>
          <p className="text-slate-400 text-sm mt-1">Manage consultation logs, scheduling availability, and patient prescriptions</p>
        </div>
        <button
          onClick={() => fetchDashboardData(false)}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50"
        >
          <RotateCw className={`w-3.5 h-3.5 text-sky-400 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing...' : 'Sync Portal'}
        </button>
      </div>

      {/* Approval Warning Banner */}
      {!stats.is_approved && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-5 flex items-start gap-4 animate-pulse">
          <AlertCircle className="w-6 h-6 text-amber-400 shrink-0" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-amber-400">Account Pending Verification</h4>
            <p className="text-slate-400 text-xs leading-normal">
              Your profile is currently undergoing credential review by the system administrator. It will not appear in patient directories until verified, but you can still customize your consulting schedules in the meantime.
            </p>
          </div>
        </div>
      )}

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Earnings */}
        <div className="glass-card rounded-2xl p-6 border border-slate-900 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Lifetime Earnings</span>
            <span className="block text-2xl font-extrabold text-sky-400">${stats.total_earnings.toFixed(2)}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Consultations */}
        <div className="glass-card rounded-2xl p-6 border border-slate-900 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Completed Consultations</span>
            <span className="block text-2xl font-extrabold text-white">{stats.total_consultations}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        {/* Rating */}
        <div className="glass-card rounded-2xl p-6 border border-slate-900 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Patient Average Rating</span>
            <span className="block text-2xl font-extrabold text-white flex items-center gap-1.5 mt-0.5">
              <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
              {stats.avg_rating > 0 ? stats.avg_rating.toFixed(1) : "N/A"}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Upcoming Consults Queue */}
      <div className="glass-card rounded-2xl p-8 border border-slate-900 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
          <h2 className="text-base font-bold text-white flex items-center gap-1.5">
            <Clock className="w-4.5 h-4.5 text-sky-400" /> Upcoming Appointment Queue
          </h2>
          <Link to="/doctor/appointments" className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 group">
            Consultations Queue <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {stats.upcoming.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-sm">
            You have no upcoming consultations scheduled on your calendar today.
          </div>
        ) : (
          <div className="space-y-4">
            {stats.upcoming.map((appt) => (
              <div key={appt.id} className="bg-slate-950/40 border border-slate-900 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-200">{appt.patient_name}</span>
                    <span className="text-[9px] uppercase border border-sky-500/25 bg-sky-500/10 text-sky-400 px-2 py-0.5 rounded-full font-bold">
                      {appt.mode}
                    </span>
                  </div>
                  <span className="block text-slate-500 text-xs">
                    Patient Contact: {appt.patient_email}
                  </span>
                  <span className="block text-slate-400 text-xs font-semibold">
                    {new Date(appt.scheduled_at).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    to="/doctor/appointments"
                    className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-xl shadow active:scale-95 transition-all"
                  >
                    Open Consult Room
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default DoctorDash;
