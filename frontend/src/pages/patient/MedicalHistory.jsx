import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FileText, Calendar, Stethoscope, Download, ShieldCheck, Activity } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

const MedicalHistory = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get('/prescriptions/my');
        if (res.success) {
          // Fetch full details of each prescription to show medication items inline!
          const detailedPrescs = await Promise.all(
            res.data.map(async (p) => {
              try {
                const detailRes = await api.get(`/prescriptions/${p.id}`);
                return detailRes.success ? detailRes.data : p;
              } catch (e) {
                return p;
              }
            })
          );
          setPrescriptions(detailedPrescs);
        }
      } catch (err) {
        console.error("Failed to load medical history timeline:", err);
        toast.error("Failed to load medical history");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const handleDownloadPDF = (prescId) => {
    api({
      url: `/prescriptions/${prescId}/pdf`,
      method: 'GET',
      responseType: 'blob',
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
    return <div className="py-24"><Spinner text="Compiling your medical history timeline..." /></div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Electronic Health History</h1>
        <p className="text-slate-400 text-sm mt-1">Vetted diagnoses, clinical consultation summaries, and prescription PDF archives</p>
      </div>

      {prescriptions.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center border border-slate-900 flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-800/40 border border-slate-700/50 flex items-center justify-center text-slate-500 mb-4">
            <Activity className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">History Empty</h3>
          <p className="text-slate-400 text-sm max-w-sm mt-1">
            You don't have any electronic medical history on record yet. Completed prescription timelines will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-8 relative">
          {/* Vertical timeline line */}
          <div className="absolute left-6 top-8 bottom-8 w-0.5 bg-slate-900 hidden md:block" />

          {prescriptions.map((presc) => (
            <div key={presc.id} className="relative md:pl-16 space-y-2 animate-fadeIn">
              
              {/* Timeline dot */}
              <div className="absolute left-3.5 w-6 h-6 rounded-full bg-slate-900 border-4 border-sky-500 flex items-center justify-center -translate-x-1/2 hidden md:block z-10" />

              {/* Medical History timeline card */}
              <div className="glass-card rounded-2xl p-6 md:p-8 border border-slate-900 space-y-6">
                
                {/* Header: Date and Doctor Details */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/60">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center">
                      <Stethoscope className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-200">{presc.doctor_name}</h3>
                      <span className="block text-slate-500 text-[10px] uppercase font-bold tracking-wider">{presc.doctor_specialisation}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4 text-sky-400" /> {presc.date}
                    </span>
                    <button
                      onClick={() => handleDownloadPDF(presc.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/30 rounded-lg transition-all"
                    >
                      <Download className="w-3.5 h-3.5" /> Download PDF
                    </button>
                  </div>
                </div>

                {/* Clinical Notes / Diagnosis */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Clinical Notes / Diagnosis</span>
                  <p className="text-slate-400 text-sm italic leading-relaxed">
                    "{presc.notes || 'No clinical notes provided.'}"
                  </p>
                </div>

                {/* Prescription Items Grid */}
                {presc.items && presc.items.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Medication Scheme</span>
                    <div className="overflow-x-auto border border-slate-900 rounded-xl">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-900">
                            <th className="px-4 py-3 font-semibold">Medicine</th>
                            <th className="px-4 py-3 font-semibold">Dosage</th>
                            <th className="px-4 py-3 font-semibold">Frequency</th>
                            <th className="px-4 py-3 font-semibold">Duration</th>
                          </tr>
                        </thead>
                        <tbody>
                          {presc.items.map((med, i) => (
                            <tr key={med.id || i} className="border-b border-slate-900/60 hover:bg-slate-900/10 text-slate-300">
                              <td className="px-4 py-3 font-bold text-slate-200">{med.medicine_name}</td>
                              <td className="px-4 py-3">{med.dosage}</td>
                              <td className="px-4 py-3">{med.frequency}</td>
                              <td className="px-4 py-3">{med.duration}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Security verification stamp */}
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600 justify-end pt-2 border-t border-slate-900/40">
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-500" /> SECURE ENCRYPTED PHI RECORD
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default MedicalHistory;
