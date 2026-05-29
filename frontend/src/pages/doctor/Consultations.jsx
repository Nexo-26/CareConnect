import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Calendar, Video, Clock, Stethoscope, Play, CheckCircle, XCircle, X, PhoneOff, Mic, MicOff, Video as VideoIcon, VideoOff } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

const ConsultationQueue = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Video Call WebRTC Simulator States
  const [activeCallAppt, setActiveCallAppt] = useState(null);
  const [showCallModal, setShowCallModal] = useState(false);
  const [micActive, setMicActive] = useState(true);
  const [videoActive, setVideoActive] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const callTimerRef = useRef(null);
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const res = await api.get('/appointments/doctor');
      if (res.success) {
        setAppointments(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch doctor appointments queue:", err);
      toast.error("Failed to load consultations queue");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (apptId, newStatus) => {
    try {
      const res = await api.patch(`/appointments/${apptId}/status`, { status: newStatus });
      if (res.success) {
        toast.success(`Consultation status updated to ${newStatus}`);
        fetchQueue();
      }
    } catch (err) {
      toast.error(err.message || "Failed to update appointment status");
    }
  };

  // Video Call WebRTC Logic
  const startCall = async (appt) => {
    // If not already in progress, auto-transition to in_progress!
    if (appt.status !== 'in_progress') {
      try {
        await api.patch(`/appointments/${appt.id}/status`, { status: 'in_progress' });
      } catch (e) {
        console.error(e);
      }
    }

    setActiveCallAppt(appt);
    setShowCallModal(true);
    setCallDuration(0);
    
    // Start duration clock
    callTimerRef.current = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    // Initialize local video stream
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn("Camera/Mic permission denied or not available. Using simulator mode.", err);
    }
  };

  const endCall = () => {
    // Clear Timer
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
    }
    // Stop camera streams
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
    setShowCallModal(false);
    setActiveCallAppt(null);
    toast.success("Consultation session ended");
    fetchQueue(); // refresh queue status
  };

  const formatDuration = (sec) => {
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  if (loading) {
    return <div className="py-24"><Spinner text="Fetching your consultation queue..." /></div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Consultation Queue</h1>
        <p className="text-slate-400 text-sm mt-1">Accept incoming consults, join WebRTC feeds, and issue digital prescriptions</p>
      </div>

      {appointments.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-slate-900 flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-800/40 border border-slate-700/50 flex items-center justify-center text-slate-500 mb-4">
            <Stethoscope className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">Queue Empty</h3>
          <p className="text-slate-400 text-sm max-w-sm mt-1">
            You have no booked patient consultations registered on your schedule currently.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((appt) => (
            <div
              key={appt.id}
              className="glass-card rounded-2xl p-6 border border-slate-900 hover:border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all duration-200"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-200">{appt.patient_name}</span>
                  
                  {/* Status Indicator */}
                  <span className={`text-[9px] uppercase font-bold border px-2 py-0.5 rounded-full ${
                    appt.status === 'completed'
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                      : appt.status === 'confirmed'
                      ? 'bg-indigo-500/10 border-indigo-500/25 text-indigo-400'
                      : appt.status === 'in_progress'
                      ? 'bg-sky-500/10 border-sky-500/25 text-sky-400 animate-pulse'
                      : appt.status === 'cancelled'
                      ? 'bg-rose-500/10 border-rose-500/25 text-rose-400'
                      : 'bg-amber-500/10 border-amber-500/25 text-amber-400'
                  }`}>
                    {appt.status}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-1 text-slate-400 text-xs font-medium">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-sky-400" /> {new Date(appt.scheduled_at).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-sky-400" /> {new Date(appt.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <span className="text-slate-500">•</span>
                  <span>Patient Contact: <b>{appt.patient_email}</b></span>
                </div>

                {appt.symptoms && (
                  <p className="text-slate-400 text-xs bg-slate-950/20 border border-slate-900 rounded-lg p-3 italic max-w-2xl leading-relaxed mt-2">
                    "Patient symptoms description: {appt.symptoms}"
                  </p>
                )}
              </div>

              {/* Interaction CTAs */}
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {appt.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleStatusUpdate(appt.id, 'confirmed')}
                      className="flex items-center gap-1 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Approve Slot
                    </button>
                    <button
                      onClick={() => handleStatusUpdate(appt.id, 'cancelled')}
                      className="flex items-center gap-1 px-4 py-2 text-xs font-semibold text-rose-400 hover:text-white bg-slate-950 border border-slate-800 hover:bg-rose-500/10 hover:border-rose-500/25 rounded-xl transition-all"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </>
                )}

                {(appt.status === 'confirmed' || appt.status === 'in_progress') && (
                  <>
                    <button
                      onClick={() => startCall(appt)}
                      className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-gradient-to-tr from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 rounded-xl shadow shadow-sky-500/10 active:scale-95 transition-all duration-200"
                    >
                      <Video className="w-4 h-4" /> Join Video Consult
                    </button>
                    
                    <Link
                      to={`/doctor/prescriptions/new?appointment_id=${appt.id}`}
                      className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/30 rounded-xl transition-all"
                    >
                      <Stethoscope className="w-4 h-4" /> Issue E-Prescription
                    </Link>
                  </>
                )}

                {appt.status === 'completed' && (
                  <>
                    {appt.has_prescription ? (
                      <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-900">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Consult Completed
                      </span>
                    ) : (
                      <Link
                        to={`/doctor/prescriptions/new?appointment_id=${appt.id}`}
                        className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/30 rounded-xl transition-all"
                      >
                        <Stethoscope className="w-4 h-4" /> Issue E-Prescription
                      </Link>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen WebRTC Consultation Video Call Simulator */}
      {showCallModal && activeCallAppt && (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between p-6">
          
          {/* Header Panel */}
          <div className="flex items-center justify-between bg-slate-900/60 backdrop-blur border border-slate-800/80 px-6 py-3 rounded-2xl">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <h3 className="text-sm font-bold text-slate-200">Consultation Session: {activeCallAppt.patient_name}</h3>
            </div>
            
            <div className="flex items-center gap-4 text-sm font-bold text-slate-300">
              <span className="font-mono bg-slate-950/80 border border-slate-900 px-3 py-1 rounded-lg">
                {formatDuration(callDuration)}
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-xs uppercase bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded">
                Video Active (Doc Feed)
              </span>
            </div>
          </div>

          {/* Main Video Body grid */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 my-6 relative min-h-0">
            {/* Main view: Patient Video Feed Simulator */}
            <div className="lg:col-span-3 bg-slate-900/40 border border-slate-900 rounded-3xl flex items-center justify-center relative overflow-hidden min-h-0">
              
              {/* Patient Placeholder video card */}
              <div className="flex flex-col items-center gap-4 animate-pulse">
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-sky-500/20 to-indigo-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
                  <Stethoscope className="w-12 h-12" />
                </div>
                <div className="text-center">
                  <h4 className="text-base font-bold text-slate-200">{activeCallAppt.patient_name}</h4>
                  <p className="text-slate-500 text-xs mt-0.5">Connecting peer-to-peer WebRTC stream...</p>
                </div>
              </div>
              
              <span className="absolute bottom-4 left-4 text-xs font-semibold bg-slate-950/80 border border-slate-900 px-3 py-1 rounded-xl text-slate-400">
                Remote Stream: Patient (Feed Sim)
              </span>
            </div>

            {/* Side view: Doctor Local Stream PIP */}
            <div className="bg-slate-900/40 border border-slate-900 rounded-3xl relative overflow-hidden flex items-center justify-center min-h-[200px] lg:min-h-0">
              {videoActive ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              ) : (
                <div className="flex flex-col items-center text-slate-600">
                  <VideoOff className="w-10 h-10 mb-2" />
                  <span className="text-xs">Your Video is Off</span>
                </div>
              )}
              
              <span className="absolute bottom-4 left-4 text-xs font-semibold bg-slate-950/80 border border-slate-900 px-3 py-1 rounded-xl text-slate-400">
                Local Stream: You (PIP)
              </span>
            </div>
          </div>

          {/* Action Control Panel */}
          <div className="flex justify-center bg-slate-900/60 backdrop-blur border border-slate-800/80 py-4 rounded-2xl">
            <div className="flex items-center gap-4">
              
              {/* Mic toggle */}
              <button
                onClick={() => setMicActive(!micActive)}
                className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all ${
                  micActive 
                    ? 'bg-slate-850 border-slate-700/60 text-slate-300 hover:bg-slate-800 hover:text-white' 
                    : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                }`}
              >
                {micActive ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>

              {/* Video toggle */}
              <button
                onClick={() => setVideoActive(!videoActive)}
                className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all ${
                  videoActive 
                    ? 'bg-slate-850 border-slate-700/60 text-slate-300 hover:bg-slate-800 hover:text-white' 
                    : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                }`}
              >
                {videoActive ? <VideoIcon className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>

              {/* End Call Button */}
              <button
                onClick={endCall}
                className="w-16 h-12 rounded-full bg-rose-500 text-white flex items-center justify-center hover:bg-rose-400 transition-all"
              >
                <PhoneOff className="w-5 h-5" />
              </button>

            </div>
          </div>

        </div>
      )}

    </div>
  );
};

export default ConsultationQueue;
