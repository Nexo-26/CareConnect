import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Calendar, FileText, Activity, Clock, ShieldCheck, ArrowRight, User, RotateCw } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

const PatientDash = () => {
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchDashboardData = async (silent = false) => {
    if (!silent) setSyncing(true);
    try {
      const apptsRes = await api.get('/appointments/my');
      const prescsRes = await api.get('/prescriptions/my');
      
      if (apptsRes.success) {
        setAppointments(apptsRes.data);
      }
      if (prescsRes.success) {
        setPrescriptions(prescsRes.data);
      }
      if (!silent && !loading) {
        toast.success("Dashboard synchronized!");
      }
    } catch (err) {
      console.error("Failed to load patient dashboard metrics:", err);
      if (!silent) toast.error("Failed to sync dashboard statistics");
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

  const handleDownloadPDF = (prescId) => {
    // Open standard PDF download endpoint in a new tab
    const token = localStorage.getItem('access_token');
    const downloadUrl = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'}/prescriptions/${prescId}/pdf?token=${token}`;
    
    // Instead of raw redirection, fetch the file as a Blob using AXIOS to guarantee that the bearer token is attached!
    api({
      url: `/prescriptions/${prescId}/pdf`,
      method: 'GET',
      responseType: 'blob', // Important!
    }).then((response) => {
      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `prescription_${prescId.slice(0, 8)}.pdf`);
      document.body.appendChild(link);
      link.click();
      toast.success("Prescription PDF downloaded successfully!");
    }).catch((err) => {
      console.error(err);
      toast.error("Failed to download prescription PDF");
    });
  };

  if (loading) {
    return <div className="py-24"><Spinner text="Loading patient portal metrics..." /></div>;
  }

  // Filter incoming/upcoming appointments
  const upcomingAppts = appointments.filter(a => ['pending', 'confirmed', 'in_progress'].includes(a.status)).slice(0, 3);
  const recentPrescs = prescriptions.slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Patient Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Manage your telemedicine slots, files, and prescription logs</p>
        </div>
        <button
          onClick={() => fetchDashboardData(false)}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50"
        >
          <RotateCw className={`w-3.5 h-3.5 text-sky-400 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing...' : 'Sync Dashboard'}
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1 */}
        <div className="glass-card rounded-2xl p-6 border border-slate-900 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Appointments</span>
            <span className="block text-2xl font-extrabold text-white">{appointments.filter(a => a.status !== 'cancelled').length}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2 */}
        <div className="glass-card rounded-2xl p-6 border border-slate-900 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Prescriptions</span>
            <span className="block text-2xl font-extrabold text-white">{prescriptions.length}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="glass-card rounded-2xl p-6 border border-slate-900 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Security Clearance</span>
            <span className="block text-sm font-bold text-emerald-400 flex items-center gap-1 mt-1">
              <ShieldCheck className="w-4 h-4" /> HIPAA Verified
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <Activity className="w-6 h-6" />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Upcoming Consultations */}
        <div className="glass-card rounded-2xl p-8 border border-slate-900 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
            <h2 className="text-base font-bold text-white flex items-center gap-1.5">
              <Clock className="w-4.5 h-4.5 text-sky-400" /> Upcoming Consultations
            </h2>
            <Link to="/appointments" className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 group">
              Manage All <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {upcomingAppts.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <p className="text-slate-500 text-sm">You have no pending or confirmed consultations booked.</p>
              <Link
                to="/doctors"
                className="inline-block px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-xl"
              >
                Book An Expert Now
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingAppts.map((appt) => (
                <div key={appt.id} className="bg-slate-950/40 border border-slate-900 rounded-xl p-4 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="block text-sm font-bold text-slate-200">{appt.doctor_name}</span>
                    <span className="block text-slate-500 text-[10px] uppercase font-bold tracking-wider">{appt.doctor_specialisation}</span>
                    <span className="block text-slate-400 text-xs mt-1">
                      {new Date(appt.scheduled_at).toLocaleString()} ({appt.mode})
                    </span>
                  </div>
                  
                  <div className="flex flex-col items-end gap-2">
                    <span className={`text-[9px] font-bold uppercase border px-2 py-0.5 rounded-full ${
                      appt.status === 'confirmed'
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                        : 'bg-amber-500/10 border-amber-500/25 text-amber-400'
                    }`}>
                      {appt.status}
                    </span>
                    <Link
                      to="/appointments"
                      className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-sky-600 border border-slate-700/60 rounded-lg hover:border-sky-500/40 transition-all"
                    >
                      Open Appointment
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Prescriptions */}
        <div className="glass-card rounded-2xl p-8 border border-slate-900 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
            <h2 className="text-base font-bold text-white flex items-center gap-1.5">
              <FileText className="w-4.5 h-4.5 text-emerald-400" /> Recent Prescriptions
            </h2>
            <Link to="/prescriptions" className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 group">
              Full History <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {recentPrescs.length === 0 ? (
            <div className="text-center py-10 space-y-1">
              <p className="text-slate-500 text-sm">No prescriptions have been issued to your account yet.</p>
              <p className="text-slate-600 text-xs">Prescriptions will appear here after doctor completions.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentPrescs.map((p) => (
                <div key={p.id} className="bg-slate-950/40 border border-slate-900 rounded-xl p-4 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="block text-sm font-bold text-slate-200">{p.doctor_name}</span>
                    <span className="block text-slate-500 text-[10px] uppercase font-bold tracking-wider">{p.doctor_specialisation}</span>
                    <span className="block text-slate-400 text-xs">
                      Issued: {p.date} • {p.items_count} medications
                    </span>
                  </div>
                  
                  <button
                    onClick={() => handleDownloadPDF(p.id)}
                    className="px-3.5 py-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/30 rounded-lg active:scale-95 transition-all duration-200"
                  >
                    Download PDF
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default PatientDash;
