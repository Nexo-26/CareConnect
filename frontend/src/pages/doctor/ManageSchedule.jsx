import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Calendar, Clock, Save, RefreshCw, CheckSquare, Square } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const STANDARD_SLOTS = [
  "09:00", "10:00", "11:00", "12:00", "13:00", 
  "14:00", "15:00", "16:00", "17:00", "18:00"
];

const ManageSchedule = () => {
  const [selectedDays, setSelectedDays] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfileSchedule();
  }, []);

  const fetchProfileSchedule = async () => {
    setLoading(true);
    try {
      const res = await api.get('/auth/me');
      if (res.success && res.data.availability) {
        const sched = res.data.availability;
        setSelectedDays(sched.days || []);
        setSelectedSlots(sched.slots || []);
      }
    } catch (err) {
      console.error("Failed to load doctor's profile availability:", err);
      toast.error("Failed to load your existing schedule");
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (day) => {
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const toggleSlot = (slot) => {
    setSelectedSlots(prev => 
      prev.includes(slot) ? prev.filter(s => s !== slot) : [...prev, slot]
    );
  };

  const handleSelectAllDays = () => {
    setSelectedDays(WEEKDAYS);
  };

  const handleClearDays = () => {
    setSelectedDays([]);
  };

  const handleSelectAllSlots = () => {
    setSelectedSlots(STANDARD_SLOTS);
  };

  const handleClearSlots = () => {
    setSelectedSlots([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch('/doctors/availability', {
        availability: {
          days: selectedDays,
          slots: selectedSlots
        }
      });
      if (res.success) {
        toast.success("Consultation availability updated successfully!");
      }
    } catch (err) {
      toast.error(err.message || "Failed to update availability");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-24"><Spinner text="Fetching your availability schedules..." /></div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Manage Slots & Schedule</h1>
          <p className="text-slate-400 text-sm mt-1">Set your weekly consultation days and available hours for patients</p>
        </div>
        
        <button
          onClick={fetchProfileSchedule}
          className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Weekday Selector */}
        <div className="glass-card rounded-2xl p-8 border border-slate-900 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
            <h2 className="text-base font-bold text-white flex items-center gap-1.5">
              <Calendar className="w-4.5 h-4.5 text-sky-400" /> 1. Select Consulting Days
            </h2>
            <div className="flex items-center gap-3 text-xs">
              <button type="button" onClick={handleSelectAllDays} className="text-sky-400 hover:underline">Select Weekdays</button>
              <span className="text-slate-700">|</span>
              <button type="button" onClick={handleClearDays} className="text-slate-500 hover:underline">Clear</button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {WEEKDAYS.map((day) => {
              const active = selectedDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-5 py-3 rounded-xl border text-sm font-bold transition-all ${
                    active
                      ? 'bg-sky-600 border-sky-500 text-white shadow shadow-sky-500/10'
                      : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slot Picker */}
        <div className="glass-card rounded-2xl p-8 border border-slate-900 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
            <h2 className="text-base font-bold text-white flex items-center gap-1.5">
              <Clock className="w-4.5 h-4.5 text-sky-400" /> 2. Select Active Hours
            </h2>
            <div className="flex items-center gap-3 text-xs">
              <button type="button" onClick={handleSelectAllSlots} className="text-sky-400 hover:underline">All Slots</button>
              <span className="text-slate-700">|</span>
              <button type="button" onClick={handleClearSlots} className="text-slate-500 hover:underline">Clear</button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {STANDARD_SLOTS.map((slot) => {
              const active = selectedSlots.includes(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => toggleSlot(slot)}
                  className={`py-3 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                    active
                      ? 'bg-sky-600 border-sky-500 text-white shadow shadow-sky-500/10'
                      : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {active ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-tr from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 rounded-xl shadow shadow-sky-500/15 disabled:opacity-50 active:scale-[0.98] transition-all duration-200"
          >
            {saving ? (
              <Spinner size="small" />
            ) : (
              <>
                <Save className="w-4.5 h-4.5" /> Save Changes
              </>
            )}
          </button>
        </div>

      </form>
      
    </div>
  );
};

export default ManageSchedule;
