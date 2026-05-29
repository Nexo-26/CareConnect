import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Menu, X, LogOut, HeartPulse, User as UserIcon, Sun, Moon } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-50 px-6 py-4 transition-all duration-200">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-sky-500/20 group-hover:scale-105 transition-all duration-200">
            <HeartPulse className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-950 via-slate-700 to-sky-600 dark:from-white dark:via-slate-100 dark:to-sky-400 bg-clip-text text-transparent transition-all duration-300">
            CareConnect
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/" className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium transition-colors duration-200">
            Home
          </Link>
          <Link to="/doctors" className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium transition-colors duration-200">
            Find Doctors
          </Link>

          {user && (
            <>
              {user.role === 'patient' && (
                <>
                  <Link to="/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium transition-colors duration-200">
                    My Dashboard
                  </Link>
                  <Link to="/appointments" className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium transition-colors duration-200">
                    Appointments
                  </Link>
                  <Link to="/prescriptions" className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium transition-colors duration-200">
                    My Prescriptions
                  </Link>
                </>
              )}

              {user.role === 'doctor' && (
                <>
                  <Link to="/doctor/dashboard" className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium transition-colors duration-200">
                    Doctor Panel
                  </Link>
                  <Link to="/doctor/appointments" className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium transition-colors duration-200">
                    Consultations
                  </Link>
                  <Link to="/doctor/schedule" className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium transition-colors duration-200">
                    Availability
                  </Link>
                </>
              )}

              {user.role === 'admin' && (
                <>
                  <Link to="/admin" className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium transition-colors duration-200">
                    Admin Dash
                  </Link>
                  <Link to="/admin/doctors" className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium transition-colors duration-200">
                    Doctor Approvals
                  </Link>
                  <Link to="/admin/users" className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium transition-colors duration-200">
                    Users
                  </Link>
                </>
              )}
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-4">
          {/* Desktop Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-slate-200/60 hover:bg-slate-200/90 dark:bg-slate-800/40 dark:hover:bg-slate-800/60 border border-slate-300/50 dark:border-slate-700/50 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all duration-200 mr-1"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-amber-500 animate-pulse" /> : <Moon className="w-4.5 h-4.5 text-indigo-600" />}
          </button>

          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-200/60 dark:bg-slate-800/40 border border-slate-300/50 dark:border-slate-700/50">
                <UserIcon className="w-4 h-4 text-sky-500 dark:text-sky-400" />
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{user.name}</span>
                <span className="text-xs uppercase bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 px-1.5 py-0.5 rounded font-bold">
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-white rounded-xl bg-slate-200/60 dark:bg-slate-800/50 border border-slate-300/50 dark:border-slate-700/50 hover:bg-rose-500/10 dark:hover:bg-rose-500/10 hover:border-rose-300/20 dark:hover:border-rose-500/20 transition-all duration-200"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-5 py-2 text-sm font-medium text-white rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 shadow-md shadow-sky-500/10 hover:shadow-sky-500/20 active:scale-95 transition-all duration-200"
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle & Theme toggle */}
        <div className="flex md:hidden items-center gap-2">
          {/* Mobile Quick Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-slate-200/60 hover:bg-slate-200/90 dark:bg-slate-800/40 dark:hover:bg-slate-800/60 border border-slate-300/50 dark:border-slate-700/50 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all duration-200"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-600" />}
          </button>
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800/50"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-4 pt-4 border-t border-slate-200 dark:border-slate-800/60 flex flex-col gap-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium px-2 py-1.5 rounded-lg hover:bg-slate-200/40 dark:hover:bg-slate-800/20"
          >
            Home
          </Link>
          <Link
            to="/doctors"
            onClick={() => setMobileMenuOpen(false)}
            className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium px-2 py-1.5 rounded-lg hover:bg-slate-200/40 dark:hover:bg-slate-800/20"
          >
            Find Doctors
          </Link>

          {user && (
            <>
              {user.role === 'patient' && (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium px-2 py-1.5 rounded-lg hover:bg-slate-200/40 dark:hover:bg-slate-800/20"
                  >
                    My Dashboard
                  </Link>
                  <Link
                    to="/appointments"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium px-2 py-1.5 rounded-lg hover:bg-slate-200/40 dark:hover:bg-slate-800/20"
                  >
                    Appointments
                  </Link>
                  <Link
                    to="/prescriptions"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium px-2 py-1.5 rounded-lg hover:bg-slate-200/40 dark:hover:bg-slate-800/20"
                  >
                    My Prescriptions
                  </Link>
                </>
              )}

              {user.role === 'doctor' && (
                <>
                  <Link
                    to="/doctor/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium px-2 py-1.5 rounded-lg hover:bg-slate-200/40 dark:hover:bg-slate-800/20"
                  >
                    Doctor Dashboard
                  </Link>
                  <Link
                    to="/doctor/appointments"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium px-2 py-1.5 rounded-lg hover:bg-slate-200/40 dark:hover:bg-slate-800/20"
                  >
                    Consultations
                  </Link>
                  <Link
                    to="/doctor/schedule"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium px-2 py-1.5 rounded-lg hover:bg-slate-200/40 dark:hover:bg-slate-800/20"
                  >
                    Availability
                  </Link>
                </>
              )}

              {user.role === 'admin' && (
                <>
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium px-2 py-1.5 rounded-lg hover:bg-slate-200/40 dark:hover:bg-slate-800/20"
                  >
                    Admin Dashboard
                  </Link>
                  <Link
                    to="/admin/doctors"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium px-2 py-1.5 rounded-lg hover:bg-slate-200/40 dark:hover:bg-slate-800/20"
                  >
                    Doctor Approvals
                  </Link>
                  <Link
                    to="/admin/users"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 text-sm font-medium px-2 py-1.5 rounded-lg hover:bg-slate-200/40 dark:hover:bg-slate-800/20"
                  >
                    Users
                  </Link>
                </>
              )}

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 mt-2 text-sm font-medium text-rose-500 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 transition-all duration-200"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          )}

          {!user && (
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center px-5 py-2.5 mt-2 text-sm font-medium text-white rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600"
            >
              Sign In
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
