import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import { Toaster } from 'react-hot-toast';

// Layout Components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Public Pages
import Home from './pages/public/Home';
import DoctorsList from './pages/public/DoctorsList';
import DoctorDetail from './pages/public/DoctorDetail';
import Auth from './pages/public/Auth';

// Patient Pages
import PatientDash from './pages/patient/Dashboard';
import MyAppointments from './pages/patient/Appointments';
import MedicalHistory from './pages/patient/MedicalHistory';

// Doctor Pages
import DoctorDash from './pages/doctor/DoctorDash';
import ManageSchedule from './pages/doctor/ManageSchedule';
import ConsultationQueue from './pages/doctor/Consultations';
import PrescriptionForm from './pages/doctor/PrescriptionForm';

// Admin Pages
import AdminDash from './pages/admin/AdminDash';
import UserManagement from './pages/admin/UserManagement';
import DoctorApprovals from './pages/admin/DoctorApprovals';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen">
          {/* Global Toast Overlay */}
          <Toaster 
            position="top-right"
            toastOptions={{
              style: {
                background: 'var(--glass-bg)',
                color: 'var(--text-primary)',
                backdropFilter: 'blur(8px)',
                border: '1px solid var(--glass-border)',
                borderRadius: '12px',
                fontSize: '13px'
              }
            }}
          />

          <Navbar />

          <main className="flex-grow">
            <Routes>
              {/* 1. Public Pathways */}
              <Route path="/" element={<Home />} />
              <Route path="/doctors" element={<DoctorsList />} />
              <Route path="/doctors/:id" element={<DoctorDetail />} />
              <Route path="/login" element={<Auth />} />
              <Route path="/register" element={<Auth />} />

              {/* 2. Patient Secure Portals */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <PatientDash />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/appointments" 
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <MyAppointments />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/prescriptions" 
                element={
                  <ProtectedRoute allowedRoles={['patient']}>
                    <MedicalHistory />
                  </ProtectedRoute>
                } 
              />

              {/* 3. Doctor Secure Portals */}
              <Route 
                path="/doctor/dashboard" 
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <DoctorDash />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/doctor/schedule" 
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <ManageSchedule />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/doctor/appointments" 
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <ConsultationQueue />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/doctor/prescriptions/new" 
                element={
                  <ProtectedRoute allowedRoles={['doctor']}>
                    <PrescriptionForm />
                  </ProtectedRoute>
                } 
              />

              {/* 4. Admin Secure Portals */}
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDash />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/users" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <UserManagement />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/admin/doctors" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <DoctorApprovals />
                  </ProtectedRoute>
                } 
              />

              {/* Fallback Catch */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
