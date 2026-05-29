import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { Search, Stethoscope, Star, SlidersHorizontal, ArrowUpDown, ShieldAlert, Award } from 'lucide-react';
import Spinner from '../../components/common/Spinner';

const DoctorsList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Search & Filter State
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [specialisationId, setSpecialisationId] = useState(searchParams.get('specialisation_id') || '');
  const [minFee, setMinFee] = useState(searchParams.get('min_fee') || '');
  const [maxFee, setMaxFee] = useState(searchParams.get('max_fee') || '');
  const [minExp, setMinExp] = useState(searchParams.get('min_experience') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'avg_rating');
  const [order, setOrder] = useState(searchParams.get('order') || 'desc');
  
  const [doctors, setDoctors] = useState([]);
  const [specialisations, setSpecialisations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sync state from query parameters when URL changes
  useEffect(() => {
    setQ(searchParams.get('q') || '');
    setSpecialisationId(searchParams.get('specialisation_id') || '');
    setMinFee(searchParams.get('min_fee') || '');
    setMaxFee(searchParams.get('max_fee') || '');
    setMinExp(searchParams.get('min_experience') || '');
    setSort(searchParams.get('sort') || 'avg_rating');
    setOrder(searchParams.get('order') || 'desc');
  }, [searchParams]);

  // Fetch specialisations for filter dropdown
  useEffect(() => {
    const fetchSpecialisations = async () => {
      try {
        const res = await api.get('/specialisations');
        if (res.success) {
          setSpecialisations(res.data);
        }
      } catch (err) {
        console.error("Failed to load specialisations:", err);
      }
    };
    fetchSpecialisations();
  }, []);

  // Fetch doctors list when searchParams change
  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        // Compile query params
        const params = {};
        if (searchParams.get('q')) params.q = searchParams.get('q');
        if (searchParams.get('specialisation_id')) params.specialisation_id = searchParams.get('specialisation_id');
        if (searchParams.get('min_fee')) params.min_fee = searchParams.get('min_fee');
        if (searchParams.get('max_fee')) params.max_fee = searchParams.get('max_fee');
        if (searchParams.get('min_experience')) params.min_experience = searchParams.get('min_experience');
        params.sort = searchParams.get('sort') || 'avg_rating';
        params.order = searchParams.get('order') || 'desc';
        params.page = 1;
        params.per_page = 50;

        const res = await api.get('/doctors', { params });
        if (res.success) {
          setDoctors(res.data);
        }
      } catch (err) {
        console.error("Failed to load doctors:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, [searchParams]);

  const handleApplyFilters = (e) => {
    if (e) e.preventDefault();
    const newParams = {};
    if (q) newParams.q = q;
    if (specialisationId) newParams.specialisation_id = specialisationId;
    if (minFee) newParams.min_fee = minFee;
    if (maxFee) newParams.max_fee = maxFee;
    if (minExp) newParams.min_experience = minExp;
    newParams.sort = sort;
    newParams.order = order;
    
    setSearchParams(newParams);
  };

  const handleClearFilters = () => {
    setQ('');
    setSpecialisationId('');
    setMinFee('');
    setMaxFee('');
    setMinExp('');
    setSort('avg_rating');
    setOrder('desc');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Find A Health Specialist</h1>
        <p className="text-slate-400 text-sm mt-1">Book secure audio/video and in-person medical consultations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* 1. Left Sidebar Filter Panel */}
        <div className="glass-card rounded-2xl p-6 h-fit space-y-6 border border-slate-900">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
            <h2 className="text-base font-bold text-white flex items-center gap-1.5">
              <SlidersHorizontal className="w-4.5 h-4.5 text-sky-400" /> Filters
            </h2>
            <button
              onClick={handleClearFilters}
              className="text-xs text-slate-500 hover:text-sky-400 transition-colors"
            >
              Clear All
            </button>
          </div>

          <form onSubmit={handleApplyFilters} className="space-y-4">
            {/* Keyword Search */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Keyword</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Doctor name, bio..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                />
              </div>
            </div>

            {/* Specialisation */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Speciality</label>
              <select
                value={specialisationId}
                onChange={(e) => setSpecialisationId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-300 text-sm focus:outline-none focus:border-sky-500"
              >
                <option value="">All Specialities</option>
                {specialisations.map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {spec.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Consultation Fee Range */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Consultation Fee</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minFee}
                  onChange={(e) => setMinFee(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-300 text-sm focus:outline-none focus:border-sky-500"
                />
                <span className="text-slate-600">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={maxFee}
                  onChange={(e) => setMaxFee(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-300 text-sm focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            {/* Minimum Experience */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Min Experience (Years)</label>
              <input
                type="number"
                placeholder="e.g. 5"
                value={minExp}
                onChange={(e) => setMinExp(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-300 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Sort & Order */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80">
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Sort By</label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-slate-300 text-xs focus:outline-none"
                >
                  <option value="avg_rating">Rating</option>
                  <option value="fee">Fee</option>
                  <option value="experience">Experience</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Order</label>
                <select
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-slate-300 text-xs focus:outline-none"
                >
                  <option value="desc">High-Low</option>
                  <option value="asc">Low-High</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 mt-4 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-xl shadow transition-colors"
            >
              Apply Filter
            </button>
          </form>
        </div>

        {/* 2. Right Listing Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="py-24">
              <Spinner text="Fetching qualified specialists..." />
            </div>
          ) : doctors.length === 0 ? (
            <div className="glass-card rounded-2xl p-12 text-center border border-slate-900 flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-800/40 border border-slate-700/50 flex items-center justify-center text-slate-500 mb-4">
                <Stethoscope className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white">No Doctors Found</h3>
              <p className="text-slate-400 text-sm max-w-sm mt-1">
                We couldn't find any approved doctor matching your exact search filters. Try clearing filters or typing another keyword.
              </p>
              <button
                onClick={handleClearFilters}
                className="mt-6 px-5 py-2.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 rounded-xl text-white shadow-md active:scale-95 transition-all duration-200"
              >
                Clear Search Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  className="glass-card rounded-2xl p-6 border border-slate-900 hover:border-sky-500/25 hover:bg-slate-800/20 glass-hover flex flex-col justify-between"
                >
                  <div>
                    {/* Header: Avatar icon & speciality name */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-bold uppercase bg-sky-500/10 text-sky-400 border border-sky-500/25 px-2 py-0.5 rounded-full">
                        {doc.specialisation ? doc.specialisation.name : "General"}
                      </span>
                      <div className="flex items-center gap-1 text-amber-400 text-xs font-bold bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        {doc.avg_rating > 0 ? doc.avg_rating.toFixed(1) : "New"}
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-slate-200 leading-tight mb-1">{doc.name}</h3>
                    <p className="text-slate-400 text-xs line-clamp-1 mb-3">{doc.qualification}</p>

                    {/* Bio */}
                    <p className="text-slate-400 text-xs line-clamp-3 leading-relaxed mb-4">
                      {doc.bio || "No professional biography has been provided by the doctor yet."}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-800/80 space-y-4">
                    {/* Stats */}
                    <div className="flex justify-between text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-slate-500" /> {doc.experience_years} Yrs Exp
                      </span>
                      <span className="font-bold text-slate-200">
                        ${doc.consultation_fee.toFixed(2)} / Consult
                      </span>
                    </div>

                    {/* Action */}
                    <Link
                      to={`/doctors/${doc.id}`}
                      className="block text-center w-full py-2.5 text-xs font-semibold text-white bg-slate-800 hover:bg-sky-600 rounded-xl transition-all duration-200"
                    >
                      Book Appointment
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default DoctorsList;
