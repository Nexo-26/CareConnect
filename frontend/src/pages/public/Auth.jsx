import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { HeartPulse, Mail, Lock, User as UserIcon, Phone, GraduationCap, Stethoscope, DollarSign, Award, ShieldAlert } from 'lucide-react';

const Auth = () => {
  const { login, registerUser, verifyOTP } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('patient');
  const [specialisations, setSpecialisations] = useState([]);
  
  // Form States
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    qualification: '',
    specialisation_id: '',
    experience_years: '',
    consultation_fee: ''
  });

  // OTP Verification States
  const [otpKey, setOtpKey] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [showOtpModal, setShowOtpModal] = useState(false);

  // Fetch specialisations on mount for doctor registration dropdown
  useEffect(() => {
    const fetchSpecialisations = async () => {
      try {
        const res = await api.get('/specialisations');
        if (res.success) {
          setSpecialisations(res.data);
          if (res.data.length > 0) {
            setFormData(prev => ({ ...prev, specialisation_id: res.data[0].id }));
          }
        }
      } catch (err) {
        console.error("Failed to load specialisations:", err);
      }
    };
    fetchSpecialisations();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (e) => {
    setRole(e.target.value);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      return toast.error("Please fill in all fields.");
    }
    
    const res = await login(formData.email, formData.password);
    if (res.success) {
      const from = location.state?.from?.pathname;
      if (from) {
        navigate(from);
      } else if (res.user.role === 'admin') {
        navigate('/admin');
      } else if (res.user.role === 'doctor') {
        navigate('/doctor/dashboard');
      } else {
        navigate('/dashboard');
      }
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password || !formData.phone) {
      return toast.error("Please fill in all basic fields.");
    }

    const registrationPayload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      role: role
    };

    if (role === 'doctor') {
      if (!formData.qualification || !formData.consultation_fee) {
        return toast.error("Qualification and consultation fee are required for doctors.");
      }
      registrationPayload.qualification = formData.qualification;
      registrationPayload.specialisation_id = formData.specialisation_id;
      registrationPayload.experience_years = parseInt(formData.experience_years) || 0;
      registrationPayload.consultation_fee = parseFloat(formData.consultation_fee) || 0;
    }

    const res = await registerUser(registrationPayload);
    if (res.success) {
      setOtpKey(res.data.otp_target);
      setShowOtpModal(true);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      return toast.error("Please enter a valid 6-digit OTP.");
    }

    const res = await verifyOTP(otpKey, otpCode);
    if (res.success) {
      setShowOtpModal(false);
      setIsLogin(true);
      // Reset form password
      setFormData(prev => ({ ...prev, password: '' }));
      toast.success("Account verified successfully! Please log in.");
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      {/* Background card with glassmorphism */}
      <div className="glass-card rounded-2xl w-full max-w-lg p-8 shadow-2xl relative border border-slate-800/80">
        
        {/* Brand Icon */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-sky-500/20 mb-3">
            <HeartPulse className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            {isLogin 
              ? "Access your telemedicine and appointment dashboard" 
              : "Get connected with elite, verified health experts"}
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex bg-slate-950/60 p-1 rounded-xl mb-6 border border-slate-900">
          <button
            onClick={() => { setIsLogin(true); }}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${
              isLogin ? 'bg-sky-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => { setIsLogin(false); }}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 ${
              !isLogin ? 'bg-sky-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Register
          </button>
        </div>

        {/* Auth Forms */}
        {isLogin ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 glass-input"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 glass-input"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 mt-6 text-sm font-semibold text-white bg-gradient-to-tr from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 rounded-xl shadow-lg shadow-sky-500/10 hover:shadow-sky-500/20 active:scale-[0.98] transition-all duration-200"
            >
              Sign In to CareConnect
            </button>
            
            <p className="text-xs text-slate-500 text-center mt-4">
              Demo Credentials: Admin: <i>admin@careconnect.com</i> / Doctor: <i>priya@example.com</i> / Password: <i>SecurePass@123</i>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            {/* Role Select */}
            <div>
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">I am Registering As A</label>
              <select
                value={role}
                onChange={handleRoleChange}
                className="w-full glass-input cursor-pointer"
              >
                <option value="patient" className="bg-slate-900">Patient (Consulting)</option>
                <option value="doctor" className="bg-slate-900">Doctor (Medical Practitioner)</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                    <UserIcon className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    name="name"
                    placeholder="Dr. Priya Mehta"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-10 glass-input"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Phone Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="9876543210"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full pl-10 glass-input"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 glass-input"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Create Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  name="password"
                  placeholder="•••••••• (Min 6 chars)"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 glass-input"
                  required
                />
              </div>
            </div>

            {/* Doctor-Specific Inputs */}
            {role === 'doctor' && (
              <div className="space-y-4 pt-4 border-t border-slate-800/80 animate-fadeIn">
                <h4 className="text-sm font-bold text-sky-400 flex items-center gap-1.5 mb-2">
                  <Stethoscope className="w-4 h-4" /> Professional Credentials
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Qualification</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                        <GraduationCap className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        name="qualification"
                        placeholder="MBBS, MD"
                        value={formData.qualification}
                        onChange={handleChange}
                        className="w-full pl-10 glass-input"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Speciality Field</label>
                    <select
                      name="specialisation_id"
                      value={formData.specialisation_id}
                      onChange={handleChange}
                      className="w-full glass-input cursor-pointer"
                    >
                      {specialisations.map((spec) => (
                        <option key={spec.id} value={spec.id} className="bg-slate-900">
                          {spec.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Experience (Years)</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                        <Award className="w-4 h-4" />
                      </span>
                      <input
                        type="number"
                        name="experience_years"
                        placeholder="5"
                        value={formData.experience_years}
                        onChange={handleChange}
                        className="w-full pl-10 glass-input"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2">Consultation Fee ($)</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
                        <DollarSign className="w-4 h-4" />
                      </span>
                      <input
                        type="number"
                        name="consultation_fee"
                        placeholder="50.00"
                        value={formData.consultation_fee}
                        onChange={handleChange}
                        className="w-full pl-10 glass-input"
                        required
                      />
                    </div>
                  </div>
                </div>

                <p className="text-slate-400 text-xs flex gap-1.5 items-start mt-2">
                  <ShieldAlert className="w-4 h-4 text-sky-400 shrink-0" />
                  Note: Doctor profiles require manual verification and approval from the system administrator before appearing on patient searches.
                </p>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 mt-6 text-sm font-semibold text-white bg-gradient-to-tr from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 rounded-xl shadow-lg active:scale-[0.98] transition-all duration-200"
            >
              Register Account
            </button>
          </form>
        )}
      </div>

      {/* OTP verification Modal Overlay */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="glass-card rounded-2xl max-w-md w-full p-8 shadow-2xl border border-slate-800 animate-scaleUp">
            <div className="flex flex-col items-center mb-6">
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 flex items-center justify-center text-sky-400 mb-3 border border-sky-500/20">
                <Phone className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="text-lg font-bold text-white">Enter OTP Code</h3>
              <p className="text-slate-400 text-xs text-center mt-1">
                We have generated a 6-digit verification code. Please retrieve it from the terminal console logs where the backend is running!
              </p>
            </div>

            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-300 text-xs font-semibold uppercase tracking-wider text-center mb-2">Verification Code</label>
                <input
                  type="text"
                  maxLength="6"
                  placeholder="000000"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center text-2xl font-mono tracking-widest bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-700 focus:outline-none focus:border-sky-500 transition-all duration-200"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 mt-4 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-xl shadow-lg shadow-sky-500/10 hover:shadow-sky-500/20 active:scale-[0.98] transition-all duration-200"
              >
                Verify Code & Activate
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Auth;
