import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Stethoscope, Star, Calendar, Clock, DollarSign, Award, HeartPulse, GraduationCap, CheckCircle, ShieldAlert } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

const DoctorDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Booking States
  const [selectedDate, setSelectedDate] = useState('');
  const [availability, setAvailability] = useState([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [symptoms, setSymptoms] = useState('');
  const [showBookingModal, setShowBookingModal] = useState(false);

  // Load next 7 days for the date selector
  const [availableDays, setAvailableDays] = useState([]);

  useEffect(() => {
    // Generate dates for the next 7 days
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const formatted = `${yyyy}-${mm}-${dd}`;
      dates.push({
        dateStr: formatted,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: d.getDate(),
        monthName: d.toLocaleDateString('en-US', { month: 'short' })
      });
    }
    setAvailableDays(dates);
    setSelectedDate(dates[0].dateStr); // Default to today
  }, []);

  // Fetch doctor profiles details
  useEffect(() => {
    const fetchDoctorDetail = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/doctors/${id}`);
        if (res.success) {
          setDoctor(res.data);
        }
      } catch (err) {
        toast.error("Doctor profile not found");
        navigate('/doctors');
      } finally {
        setLoading(false);
      }
    };
    fetchDoctorDetail();
  }, [id, navigate]);

  // Query slot availability when selectedDate changes
  useEffect(() => {
    if (!selectedDate) return;
    
    const fetchAvailability = async () => {
      setLoadingAvailability(true);
      setSelectedSlot(null); // Clear selected slot
      try {
        const res = await api.get(`/doctors/${id}/availability`, {
          params: { start_date: selectedDate, end_date: selectedDate }
        });
        if (res.success && res.data.length > 0) {
          setAvailability(res.data[0].slots || []);
        } else {
          setAvailability([]);
        }
      } catch (err) {
        console.error("Failed to fetch slots:", err);
        setAvailability([]);
      } finally {
        setLoadingAvailability(false);
      }
    };
    fetchAvailability();
  }, [id, selectedDate]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please login to book an appointment");
      return navigate('/login');
    }
    if (user.role !== 'patient') {
      return toast.error("Only registered patients can book consultations");
    }
    if (!selectedSlot) {
      return toast.error("Please choose a time slot");
    }

    // scheduled_at format: YYYY-MM-DDTHH:MM:SS
    const scheduled_at = `${selectedDate}T${selectedSlot}:00`;

    try {
      const res = await api.post('/appointments', {
        doctor_id: id,
        scheduled_at,
        mode: 'video', // Default mode
        symptoms
      });
      if (res.success) {
        setShowBookingModal(false);
        toast.success("Appointment booked successfully!");
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.message || "Failed to book appointment");
    }
  };

  if (loading) {
    return <div className="py-24"><Spinner text="Loading medical expert details..." /></div>;
  }

  if (!doctor) return null;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fadeIn">
      
      {/* Back button */}
      <div>
        <Link to="/doctors" className="text-sm text-slate-500 hover:text-sky-400 transition-colors">
          &larr; Back to Listings
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* 1. Profile and Reviews Panel */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Main Card */}
          <div className="glass-card rounded-2xl p-8 border border-slate-900 space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-sky-500/20 to-indigo-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400">
                  <Stethoscope className="w-8 h-8" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">{doctor.name}</h1>
                  <p className="text-slate-400 text-sm mt-0.5">{doctor.qualification}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-amber-400 font-bold bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full text-sm">
                <Star className="w-4 h-4 fill-amber-400" />
                {Number(doctor.avg_rating) > 0 ? Number(doctor.avg_rating).toFixed(1) : "New"}
              </div>
            </div>

            {/* Stats list */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-4 text-center">
                <Award className="w-5 h-5 text-sky-400 mx-auto mb-1.5" />
                <span className="block text-[10px] text-slate-500 uppercase font-semibold">Experience</span>
                <span className="block font-bold text-slate-200 text-sm">{doctor.experience_years} Years</span>
              </div>
              <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-4 text-center">
                <GraduationCap className="w-5 h-5 text-sky-400 mx-auto mb-1.5" />
                <span className="block text-[10px] text-slate-500 uppercase font-semibold">Speciality</span>
                <span className="block font-bold text-slate-200 text-sm leading-tight line-clamp-1">{doctor.specialisation ? doctor.specialisation.name : 'General'}</span>
              </div>
              <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-4 text-center">
                <DollarSign className="w-5 h-5 text-sky-400 mx-auto mb-1.5" />
                <span className="block text-[10px] text-slate-500 uppercase font-semibold">Hourly Fee</span>
                <span className="block font-bold text-slate-200 text-sm">${Number(doctor.consultation_fee || 0).toFixed(2)}</span>
              </div>
            </div>

            {/* Biography */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Biography</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {doctor.bio || `${doctor.name} is a highly accomplished ${doctor.specialisation ? doctor.specialisation.name.toLowerCase() : 'practitioner'} dedicated to providing paperless telemedicine services.`}
              </p>
            </div>
          </div>

          {/* Patient Reviews Segment */}
          <div className="glass-card rounded-2xl p-8 border border-slate-900 space-y-6">
            <h2 className="text-lg font-bold text-white">Patient Reviews ({(doctor.reviews || []).length})</h2>
            
            {!(doctor.reviews && doctor.reviews.length > 0) ? (
              <p className="text-slate-500 text-sm py-4">No reviews have been submitted for this doctor yet.</p>
            ) : (
              <div className="space-y-4">
                {doctor.reviews.map((rev) => (
                  <div key={rev.id} className="bg-slate-950/30 border border-slate-900 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-300">{rev.patient_name}</span>
                      <div className="flex items-center gap-1 text-amber-400 text-xs font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-400" /> {rev.rating} Stars
                      </div>
                    </div>
                    <p className="text-slate-400 text-sm italic">"{rev.comment || 'No review comments.'}"</p>
                    <span className="block text-[10px] text-slate-600 text-right">{rev.created_at}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 2. Interactive Booking Slots Selector */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 border border-slate-900 space-y-6 sticky top-24">
            <h2 className="text-base font-bold text-white flex items-center gap-1.5 pb-4 border-b border-slate-800/80">
              <Calendar className="w-4.5 h-4.5 text-sky-400" /> Consultation Booking
            </h2>

            {/* Date Swiper */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Select Date</label>
              <div className="flex gap-2 overflow-x-auto pb-2 shrink-0 select-none">
                {availableDays.map((d) => (
                  <button
                    key={d.dateStr}
                    type="button"
                    onClick={() => { setSelectedDate(d.dateStr); }}
                    className={`flex flex-col items-center justify-center p-3 min-w-[65px] rounded-xl border text-center transition-all ${
                      selectedDate === d.dateStr
                        ? 'bg-sky-600 border-sky-500 text-white shadow-md shadow-sky-500/10'
                        : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider">{d.dayName}</span>
                    <span className="text-base font-extrabold my-0.5">{d.dayNum}</span>
                    <span className="text-[9px] font-medium">{d.monthName}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Time Slot Picker */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Select Time Slot</label>
              
              {loadingAvailability ? (
                <Spinner size="small" text="Reading slots..." />
              ) : availability.length === 0 ? (
                <div className="p-4 text-center bg-slate-950/40 border border-slate-900 rounded-xl text-xs text-slate-500">
                  Doctor has no scheduled slots for {selectedDate}.
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {availability.map((slot) => (
                    <button
                      key={slot.time}
                      disabled={!slot.available}
                      onClick={() => { setSelectedSlot(slot.time); }}
                      className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                        !slot.available
                          ? 'bg-slate-950/20 border-slate-950 text-slate-700 cursor-not-allowed line-through'
                          : selectedSlot === slot.time
                          ? 'bg-gradient-to-tr from-sky-600 to-indigo-600 border-sky-500 text-white font-extrabold shadow'
                          : 'bg-slate-950/40 border-slate-900 text-slate-300 hover:border-slate-800'
                      }`}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Pricing details */}
            <div className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl flex items-center justify-between">
              <span className="text-xs text-slate-400 font-medium">Consultation Subtotal</span>
              <span className="text-base font-extrabold text-sky-400">${Number(doctor.consultation_fee || 0).toFixed(2)}</span>
            </div>

            {/* Confirm CTA */}
            <button
              onClick={() => {
                if (!user) {
                  toast.error("Please login to proceed with booking");
                  return navigate('/login');
                }
                if (!selectedSlot) {
                  return toast.error("Please select a time slot first");
                }
                setShowBookingModal(true);
              }}
              disabled={!selectedSlot}
              className="w-full py-3 text-sm font-semibold text-white bg-gradient-to-tr from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow active:scale-[0.98] transition-all duration-200"
            >
              Continue to Booking
            </button>
          </div>
        </div>

      </div>

      {/* Booking Form symptoms Modal overlay */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="glass-card rounded-2xl max-w-lg w-full p-8 shadow-2xl border border-slate-800 animate-scaleUp space-y-6">
            
            <div className="flex items-center gap-3 pb-4 border-b border-slate-800/80">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 flex items-center justify-center text-sky-400 border border-sky-500/20">
                <HeartPulse className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Confirm Your Appointment</h3>
                <p className="text-xs text-slate-400 mt-0.5">Secure Video consultation with {doctor.name}</p>
              </div>
            </div>

            {/* Appointment Recap */}
            <div className="grid grid-cols-2 gap-4 bg-slate-950/50 border border-slate-900 rounded-xl p-4 text-xs text-slate-300">
              <div>
                <span className="block text-slate-500 font-semibold mb-0.5">DATE</span>
                <span className="font-bold flex items-center gap-1 text-slate-200">
                  <Calendar className="w-3.5 h-3.5 text-sky-400" /> {selectedDate}
                </span>
              </div>
              <div>
                <span className="block text-slate-500 font-semibold mb-0.5">TIME SLOT</span>
                <span className="font-bold flex items-center gap-1 text-slate-200">
                  <Clock className="w-3.5 h-3.5 text-sky-400" /> {selectedSlot}
                </span>
              </div>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Symptoms & Diagnosis Notes</label>
                <textarea
                  placeholder="Describe your symptoms (e.g. cold, chest pain, duration)..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  rows="4"
                  className="w-full glass-input placeholder-slate-600"
                  required
                />
              </div>

              <p className="text-[10px] text-slate-500 flex gap-1.5 items-start leading-normal">
                <ShieldAlert className="w-4 h-4 text-sky-500 shrink-0" />
                By submitting this booking request, you authorize the consultation fee of ${Number(doctor.consultation_fee || 0).toFixed(2)} to be charged to your CareConnect patient profile. The consult will be initiated via encrypted video streaming.
              </p>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowBookingModal(false); }}
                  className="flex-1 py-3 text-sm font-semibold text-slate-300 hover:text-white rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-xl shadow active:scale-[0.98] transition-all"
                >
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default DoctorDetail;
