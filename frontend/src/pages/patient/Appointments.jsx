import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Calendar, Video, Clock, Star, MessageSquareCode, ShieldAlert, AlertCircle, X, Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff, RotateCw } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // Review Modal States
  const [reviewApptId, setReviewApptId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);

  // Video Call WebRTC Simulator States
  const [activeCallAppt, setActiveCallAppt] = useState(null);
  const [showCallModal, setShowCallModal] = useState(false);
  const [micActive, setMicActive] = useState(true);
  const [videoActive, setVideoActive] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const callTimerRef = useRef(null);
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);

  const fetchAppointments = async (silent = false) => {
    if (!silent) setSyncing(true);
    try {
      const res = await api.get('/appointments/my');
      if (res.success) {
        setAppointments(res.data);
      }
      if (!silent && !loading) {
        toast.success("Consultation log synchronized!");
      }
    } catch (err) {
      console.error("Failed to load appointments:", err);
      if (!silent) toast.error("Failed to load appointments");
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchAppointments();

    // Auto-sync every 15 seconds in the background
    const interval = setInterval(() => {
      fetchAppointments(true);
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const handleCancel = async (apptId) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      const res = await api.delete(`/appointments/${apptId}`);
      if (res.success) {
        toast.success("Appointment cancelled successfully");
        fetchAppointments();
      }
    } catch (err) {
      toast.error(err.message || "Failed to cancel appointment");
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewApptId) return;

    try {
      const res = await api.post(`/appointments/${reviewApptId}/review`, {
        rating: parseInt(rating),
        comment
      });
      if (res.success) {
        setShowReviewModal(false);
        setComment('');
        setRating(5);
        toast.success("Review submitted successfully! Thank you!");
        fetchAppointments();
      }
    } catch (err) {
      toast.error(err.message || "Failed to submit review");
    }
  };

  // Video Call WebRTC Logic
  const startCall = async (appt) => {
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
  };

  const formatDuration = (sec) => {
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  if (loading) {
    return <div className="py-24"><Spinner text="Fetching your appointment logs..." /></div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Consultation Log</h1>
          <p className="text-slate-400 text-sm mt-1">Bookings timeline, WebRTC video links, and prescription summaries</p>
        </div>
        <button
          onClick={() => fetchAppointments(false)}
          disabled={syncing}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50"
        >
          <RotateCw className={`w-3.5 h-3.5 text-sky-400 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Syncing...' : 'Sync Log'}
        </button>
      </div>

      {appointments.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-slate-900 flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-800/40 border border-slate-700/50 flex items-center justify-center text-slate-500 mb-4">
            <Calendar className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">No Consultations Yet</h3>
          <p className="text-slate-400 text-sm max-w-sm mt-1">
            You haven't scheduled any clinical appointments yet. Browse our verified medical professionals directory.
          </p>
          <Link
            to="/doctors"
            className="mt-6 px-5 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 rounded-xl text-white shadow-md"
          >
            Find a Medical Doctor
          </Link>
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
                  <span className="text-sm font-bold text-slate-200">{appt.doctor_name}</span>
                  <span className="text-[9px] uppercase bg-sky-500/10 text-sky-400 border border-sky-500/25 px-2 py-0.5 rounded-full font-bold">
                    {appt.doctor_specialisation}
                  </span>
                  
                  {/* Status Indicator */}
                  <span className={`text-[9px] uppercase font-bold border px-2 py-0.5 rounded-full ${
                    appt.status === 'completed'
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                      : appt.status === 'confirmed'
                      ? 'bg-indigo-500/10 border-indigo-500/25 text-indigo-400'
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
                  <span>Fee Charged: <b>${appt.total_fee.toFixed(2)}</b></span>
                </div>

                {appt.symptoms && (
                  <p className="text-slate-400 text-xs bg-slate-950/20 border border-slate-900 rounded-lg p-3 italic max-w-2xl leading-relaxed mt-2">
                    "Symptoms: {appt.symptoms}"
                  </p>
                )}
              </div>

              {/* Interaction CTAs */}
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {appt.status === 'confirmed' && (
                  <>
                    <button
                      onClick={() => startCall(appt)}
                      className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-gradient-to-tr from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 rounded-xl shadow shadow-sky-500/10 active:scale-95 transition-all duration-200"
                    >
                      <Video className="w-4 h-4 animate-pulse" /> Join Video Consult
                    </button>
                    <button
                      onClick={() => handleCancel(appt.id)}
                      className="px-4 py-2.5 text-xs font-semibold text-rose-400 hover:text-white rounded-xl bg-slate-950 border border-slate-800 hover:bg-rose-500/10 hover:border-rose-500/25 transition-all"
                    >
                      Cancel
                    </button>
                  </>
                )}

                {appt.status === 'pending' && (
                  <button
                    onClick={() => handleCancel(appt.id)}
                    className="px-4 py-2.5 text-xs font-semibold text-rose-400 hover:text-white rounded-xl bg-slate-950 border border-slate-800 hover:bg-rose-500/10 hover:border-rose-500/25 transition-all"
                  >
                    Cancel Booking
                  </button>
                )}

                {appt.status === 'completed' && (
                  <div className="flex items-center gap-3">
                    {appt.has_prescription && (
                      <Link
                        to="/prescriptions"
                        className="px-4 py-2.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-xl transition-all"
                      >
                        View Prescription
                      </Link>
                    )}
                    
                    {appt.reviewed ? (
                      <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-900">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> Rated
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          setReviewApptId(appt.id);
                          setShowReviewModal(true);
                        }}
                        className="px-4 py-2.5 text-xs font-semibold text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 rounded-xl active:scale-95 transition-all"
                      >
                        Submit Review
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 1. Review Submission Modal Overlay */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="glass-card rounded-2xl max-w-md w-full p-8 shadow-2xl border border-slate-800 animate-scaleUp space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-800/80">
              <h3 className="text-base font-bold text-white flex items-center gap-1.5">
                <Star className="w-4.5 h-4.5 text-amber-400 fill-amber-400" /> Share Your Consultation Rating
              </h3>
              <button onClick={() => setShowReviewModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Rating Score</label>
                <div className="flex items-center justify-center gap-2 bg-slate-950/50 p-4 rounded-xl border border-slate-900">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setRating(val)}
                      className="p-1 focus:outline-none transition-transform active:scale-90"
                    >
                      <Star className={`w-8 h-8 ${val <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Review Comment</label>
                <textarea
                  placeholder="Share details about your consultation experience..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows="4"
                  className="w-full glass-input placeholder-slate-600 text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-xl shadow active:scale-[0.98] transition-all"
              >
                Submit Consultation Review
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Fullscreen WebRTC Consultation Video Call Simulator */}
      {showCallModal && activeCallAppt && (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between p-6">
          
          {/* Header Panel */}
          <div className="flex items-center justify-between bg-slate-900/60 backdrop-blur border border-slate-800/80 px-6 py-3 rounded-2xl">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <h3 className="text-sm font-bold text-slate-200">Consultation Session: {activeCallAppt.doctor_name}</h3>
            </div>
            
            <div className="flex items-center gap-4 text-sm font-bold text-slate-300">
              <span className="font-mono bg-slate-950/80 border border-slate-900 px-3 py-1 rounded-lg">
                {formatDuration(callDuration)}
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-xs uppercase bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded">
                Video Active
              </span>
            </div>
          </div>

          {/* Main Video Body grid */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 my-6 relative min-h-0">
            {/* Main view: Vetted Medical Specialist */}
            <div className="lg:col-span-3 bg-slate-900/40 border border-slate-900 rounded-3xl flex items-center justify-center relative overflow-hidden min-h-0">
              
              {/* Vetted Doctor Placeholder video card */}
              <div className="flex flex-col items-center gap-4 animate-pulse">
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-sky-500/20 to-indigo-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
                  <Video className="w-12 h-12" />
                </div>
                <div className="text-center">
                  <h4 className="text-base font-bold text-slate-200">{activeCallAppt.doctor_name}</h4>
                  <p className="text-slate-500 text-xs mt-0.5">Connecting peer-to-peer WebRTC stream...</p>
                </div>
              </div>
              
              <span className="absolute bottom-4 left-4 text-xs font-semibold bg-slate-950/80 border border-slate-900 px-3 py-1 rounded-xl text-slate-400">
                Remote Stream: Doctor (Feed Sim)
              </span>
            </div>

            {/* Side view: Patient Local Stream PIP */}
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

export default MyAppointments;
