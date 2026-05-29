import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { Search, Heart, Baby, Sparkles, Brain, Activity, Stethoscope, Video, ShieldCheck, FileText, ArrowRight } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

const iconMap = {
  Heart: Heart,
  Baby: Baby,
  Sparkles: Sparkles,
  Brain: Brain,
  Activity: Activity,
  Stethoscope: Stethoscope
};

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [specialisations, setSpecialisations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSpecialisations = async () => {
      try {
        const res = await api.get('/specialisations');
        if (res.success) {
          setSpecialisations(res.data);
        }
      } catch (err) {
        console.error("Failed to load specialisations:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSpecialisations();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/doctors?q=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/doctors');
    }
  };

  return (
    <div className="space-y-16 pb-16">
      
      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-12 text-center relative space-y-6">
        {/* Decorative ambient blur behind hero */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -z-10 w-96 h-96 rounded-full bg-sky-500/10 blur-[120px]" />
        
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <ShieldCheck className="w-3.5 h-3.5" /> HIPAA Compliant Telehealth
        </div>
        
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
          Elite Health Consultations,<br/>
          <span className="bg-gradient-to-r from-sky-600 via-teal-500 to-indigo-600 dark:from-sky-400 dark:via-teal-300 dark:to-indigo-400 bg-clip-text text-transparent">
            Instantly From Anywhere
          </span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-slate-600 dark:text-slate-400 text-base md:text-lg leading-relaxed">
          Skip the clinic waiting rooms. Book video appointments with premium, verified specialists, receive digital prescriptions, and securely manage your medical files in one place.
        </p>

        {/* Home Search bar */}
        <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto pt-4 relative">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-500">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="Search doctors by name, biography, or medical field..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-28 py-3.5 glass-input bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-xl shadow-sky-500/5 focus:shadow-sky-500/10"
            />
            <button
              type="submit"
              className="absolute right-2 top-1.5 bottom-1.5 px-5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white rounded-xl text-sm font-semibold active:scale-95 shadow transition-all duration-200"
            >
              Search
            </button>
          </div>
        </form>
      </section>

      {/* 2. Specialisation Categories Grid */}
      <section className="max-w-7xl mx-auto px-6 space-y-6">
        <div className="text-center md:text-left flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Browse Medical Specialities</h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">Get custom consults from vetted clinical specialists</p>
          </div>
          <Link to="/doctors" className="text-sky-400 hover:text-sky-300 text-sm font-semibold flex items-center gap-1 group">
            View All Doctors <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <Spinner text="Loading specialities..." />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {specialisations.map((spec) => {
              const IconComponent = iconMap[spec.icon] || Stethoscope;
              return (
                <Link
                  key={spec.id}
                  to={`/doctors?specialisation_id=${spec.id}`}
                  className="glass-card rounded-2xl p-6 text-center hover:border-sky-500/30 hover:bg-slate-800/30 group active:scale-[0.98] transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center mx-auto mb-4 group-hover:bg-sky-500/10 group-hover:border-sky-500/20 group-hover:text-sky-500 dark:group-hover:text-sky-400 text-slate-500 dark:text-slate-400 transition-all duration-300">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-slate-700 dark:text-slate-200 text-sm group-hover:text-sky-600 dark:group-hover:text-white transition-colors">
                    {spec.name}
                  </h3>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Features Highlight Layout */}
      <section className="max-w-7xl mx-auto px-6 bg-slate-100/50 dark:bg-slate-900/20 py-12 rounded-3xl border border-slate-200 dark:border-slate-900">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white text-center mb-10">CareConnect Digital Experience</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Card 1 */}
          <div className="flex flex-col items-center text-center p-4">
            <div className="w-14 h-14 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center mb-4">
              <Video className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">24/7 Encrypted Video Calls</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2 max-w-xs">
              Private, secure, peer-to-peer WebRTC telemedicine consults via integrated Daily.co rooms. No external downloads required.
            </p>
          </div>

          {/* Card 2 */}
          <div className="flex flex-col items-center text-center p-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Verified Medical Experts</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2 max-w-xs">
              All doctors undergo strict qualification audits and license reviews by administrators before receiving approval to consult.
            </p>
          </div>

          {/* Card 3 */}
          <div className="flex flex-col items-center text-center p-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
              <FileText className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Instant E-Prescriptions</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2 max-w-xs">
              Download professionally compiled prescription PDF sheets directly, featuring pill dosages, frequencies, and digital verification keys.
            </p>
          </div>

        </div>
      </section>
      
    </div>
  );
};

export default Home;
