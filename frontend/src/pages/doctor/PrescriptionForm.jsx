import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Stethoscope, Plus, Trash2, Save, FileText, ArrowLeft } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

const PrescriptionForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const appointmentId = searchParams.get('appointment_id') || '';

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form Fields
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [medications, setMedications] = useState([
    { medicine_name: '', dosage: '', frequency: '', duration: '' }
  ]);

  useEffect(() => {
    if (!appointmentId) {
      toast.error("Appointment ID is missing");
      return navigate('/doctor/appointments');
    }
    
    // Fetch details of target appointment to verify and show patient name!
    const fetchAppointmentDetails = async () => {
      try {
        const res = await api.get('/appointments/doctor');
        if (res.success) {
          const appt = res.data.find(a => a.id === appointmentId);
          if (appt) {
            setAppointment(appt);
          } else {
            toast.error("Appointment not found or unauthorized");
            navigate('/doctor/appointments');
          }
        }
      } catch (err) {
        console.error("Failed to load appointment details:", err);
        navigate('/doctor/appointments');
      } finally {
        setLoading(false);
      }
    };
    fetchAppointmentDetails();
  }, [appointmentId, navigate]);

  const handleAddMedication = () => {
    setMedications(prev => [
      ...prev,
      { medicine_name: '', dosage: '', frequency: '', duration: '' }
    ]);
  };

  const handleRemoveMedication = (index) => {
    if (medications.length === 1) {
      return toast.error("A prescription requires at least one medication line.");
    }
    setMedications(prev => prev.filter((_, i) => i !== index));
  };

  const handleMedicationChange = (index, field, value) => {
    setMedications(prev => {
      const copy = [...prev];
      copy[index][field] = value;
      return copy;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate medications
    const invalid = medications.some(m => !m.medicine_name || !m.dosage || !m.frequency || !m.duration);
    if (invalid) {
      return toast.error("Please fill in all columns of the medication lines.");
    }

    setSaving(true);
    try {
      const payload = {
        appointment_id: appointmentId,
        notes,
        items: medications
      };
      if (followUpDate) {
        payload.follow_up_date = followUpDate;
      }

      const res = await api.post('/prescriptions', payload);
      if (res.success) {
        toast.success("E-Prescription issued successfully!");
        navigate('/doctor/appointments');
      }
    } catch (err) {
      toast.error(err.message || "Failed to issue prescription");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-24"><Spinner text="Preloading patient consultation record..." /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-8 animate-fadeIn">
      
      {/* Back button */}
      <div>
        <Link to="/doctor/appointments" className="text-sm text-slate-500 hover:text-sky-400 flex items-center gap-1.5 w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to Queue
        </Link>
      </div>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Create E-Prescription</h1>
        <p className="text-slate-400 text-sm mt-1">Issue secure digital prescriptions with specific medicine pill durations</p>
      </div>

      {appointment && (
        <div className="glass-card rounded-2xl p-6 border border-slate-900 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="block text-slate-500 font-semibold mb-0.5">PATIENT NAME</span>
            <span className="font-bold text-slate-200 text-sm">{appointment.patient_name}</span>
          </div>
          <div>
            <span className="block text-slate-500 font-semibold mb-0.5">PHONE NUMBER</span>
            <span className="font-bold text-slate-200 text-sm">{appointment.patient_phone || 'N/A'}</span>
          </div>
          <div>
            <span className="block text-slate-500 font-semibold mb-0.5">CONSULT DATE</span>
            <span className="font-bold text-slate-200 text-sm">{new Date(appointment.scheduled_at).toLocaleDateString()}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Diagnosis & Notes */}
        <div className="glass-card rounded-2xl p-8 border border-slate-900 space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-1.5 pb-4 border-b border-slate-800/80">
            <FileText className="w-4.5 h-4.5 text-sky-400" /> 1. Diagnosis & Clinical Notes
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Clinical Diagnosis Notes</label>
              <textarea
                placeholder="Enter physical observations, clinical diagnosis, or general instructions..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="4"
                className="w-full glass-input placeholder-slate-600 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Suggested Follow-up</label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full glass-input text-sm cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Medications List */}
        <div className="glass-card rounded-2xl p-8 border border-slate-900 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
            <h2 className="text-base font-bold text-white flex items-center gap-1.5">
              <Stethoscope className="w-4.5 h-4.5 text-emerald-400" /> 2. Prescribed Medications
            </h2>
            <button
              type="button"
              onClick={handleAddMedication}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/30 rounded-lg transition-all"
            >
              <Plus className="w-4 h-4" /> Add Medicine
            </button>
          </div>

          <div className="space-y-4">
            {medications.map((med, idx) => (
              <div
                key={idx}
                className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl flex flex-col md:flex-row gap-4 items-end justify-between animate-fadeIn"
              >
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 flex-1 w-full text-left">
                  {/* Medicine Name */}
                  <div className="sm:col-span-1.5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Medicine Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Paracetamol"
                      value={med.medicine_name}
                      onChange={(e) => handleMedicationChange(idx, 'medicine_name', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 text-xs focus:outline-none focus:border-sky-500"
                      required
                    />
                  </div>

                  {/* Dosage */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Dosage</label>
                    <input
                      type="text"
                      placeholder="e.g. 500mg, 1 tablet"
                      value={med.dosage}
                      onChange={(e) => handleMedicationChange(idx, 'dosage', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 text-xs focus:outline-none focus:border-sky-500"
                      required
                    />
                  </div>

                  {/* Frequency */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Frequency</label>
                    <input
                      type="text"
                      placeholder="e.g. 1-0-1, daily"
                      value={med.frequency}
                      onChange={(e) => handleMedicationChange(idx, 'frequency', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 text-xs focus:outline-none focus:border-sky-500"
                      required
                    />
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Duration</label>
                    <input
                      type="text"
                      placeholder="e.g. 5 days, 1 month"
                      value={med.duration}
                      onChange={(e) => handleMedicationChange(idx, 'duration', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-slate-200 text-xs focus:outline-none focus:border-sky-500"
                      required
                    />
                  </div>
                </div>

                {/* Remove button */}
                <button
                  type="button"
                  onClick={() => handleRemoveMedication(idx)}
                  className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 hover:border-rose-500/35 text-rose-400 rounded-lg active:scale-95 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Action Panel */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-tr from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 rounded-xl shadow active:scale-[0.98] transition-all duration-200"
          >
            {saving ? <Spinner size="small" /> : <><Save className="w-4.5 h-4.5" /> Issue Digital Prescription</>}
          </button>
        </div>

      </form>
      
    </div>
  );
};

export default PrescriptionForm;
