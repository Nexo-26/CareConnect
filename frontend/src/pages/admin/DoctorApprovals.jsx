import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Stethoscope, CheckCircle, ShieldAlert, XOctagon } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

const DoctorApprovals = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctorsList();
  }, []);

  const fetchDoctorsList = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/doctors');
      if (res.success) {
        setDoctors(res.data);
      }
    } catch (err) {
      console.error("Failed to load doctors list for approvals:", err);
      toast.error("Failed to load doctors approvals registry");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (doctorProfileId) => {
    try {
      const res = await api.patch(`/admin/doctors/${doctorProfileId}/approve`);
      if (res.success) {
        toast.success("Doctor profile approved successfully!");
        fetchDoctorsList(); // Refresh list
      }
    } catch (err) {
      toast.error(err.message || "Failed to approve doctor profile");
    }
  };

  const handleSuspend = async (doctorProfileId) => {
    if (!window.confirm("Are you sure you want to suspend this doctor profile? They will no longer appear on search listings.")) return;
    
    try {
      const res = await api.patch(`/admin/doctors/${doctorProfileId}/suspend`);
      if (res.success) {
        toast.success("Doctor profile suspended successfully.");
        fetchDoctorsList(); // Refresh list
      }
    } catch (err) {
      toast.error(err.message || "Failed to suspend doctor profile");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Doctor Credentials Registry</h1>
        <p className="text-slate-400 text-sm mt-1">Audit physician qualifications, verify licenses, and toggle listings approvals</p>
      </div>

      {/* Grid listing */}
      <div className="glass-card rounded-2xl border border-slate-900 overflow-hidden">
        {loading ? (
          <div className="py-24"><Spinner text="Fetching physician registries..." /></div>
        ) : doctors.length === 0 ? (
          <div className="text-center py-16 text-slate-500 text-sm">
            No doctor records found in the database.
          </div>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/80 text-slate-400 border-b border-slate-900 font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">Physician Name</th>
                  <th className="px-6 py-4">Speciality</th>
                  <th className="px-6 py-4">Qualifications</th>
                  <th className="px-6 py-4">Registered Email</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doc) => (
                  <tr key={doc.id} className="border-b border-slate-900/60 hover:bg-slate-900/10 text-slate-300">
                    <td className="px-6 py-4 font-bold text-slate-200">{doc.name}</td>
                    <td className="px-6 py-4 font-semibold text-sky-400">{doc.specialisation || 'General'}</td>
                    <td className="px-6 py-4">{doc.qualification}</td>
                    <td className="px-6 py-4 font-mono">{doc.email}</td>
                    <td className="px-6 py-4">
                      {doc.is_approved ? (
                        <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/25 uppercase">
                          <CheckCircle className="w-3.5 h-3.5" /> Approved
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-400 flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/25 uppercase animate-pulse">
                          <ShieldAlert className="w-3.5 h-3.5" /> Pending Audit
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {doc.is_approved ? (
                        <button
                          onClick={() => handleSuspend(doc.id)}
                          className="px-3 py-1.5 text-xs font-bold text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 rounded-lg active:scale-95 transition-all flex items-center gap-1.5 ml-auto"
                        >
                          <XOctagon className="w-3.5 h-3.5" /> Suspend
                        </button>
                      ) : (
                        <button
                          onClick={() => handleApprove(doc.id)}
                          className="px-3 py-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 rounded-lg active:scale-95 transition-all flex items-center gap-1.5 ml-auto"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Verify & Approve
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default DoctorApprovals;
