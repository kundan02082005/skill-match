import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import PublicJobsPage from './pages/PublicJobsPage';
import CompanyPublicProfilePage from './pages/CompanyPublicProfilePage';

import SeekerLoginPage from './pages/auth/SeekerLoginPage';
import SeekerRegisterPage from './pages/auth/SeekerRegisterPage';
import CompanyLoginPage from './pages/auth/CompanyLoginPage';
import CompanyRegisterPage from './pages/auth/CompanyRegisterPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';

import SeekerDashboard from './pages/seeker/SeekerDashboard';
import CompanyDashboard from './pages/company/CompanyDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { borderRadius: '10px', fontSize: '13px', fontWeight: 600 },
          }}
        />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/jobs" element={<PublicJobsPage />} />
          <Route path="/companies/:id" element={<CompanyPublicProfilePage />} />

          {/* Job Seeker Portal */}
          <Route path="/seeker/login" element={<SeekerLoginPage />} />
          <Route path="/seeker/register" element={<SeekerRegisterPage />} />
          <Route
            path="/seeker/dashboard/*"
            element={
              <ProtectedRoute allowedRoles={['seeker']}>
                <SeekerDashboard />
              </ProtectedRoute>
            }
          />

          {/* Company Portal */}
          <Route path="/company/login" element={<CompanyLoginPage />} />
          <Route path="/company/register" element={<CompanyRegisterPage />} />
          <Route
            path="/company/dashboard/*"
            element={
              <ProtectedRoute allowedRoles={['company']}>
                <CompanyDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Portal */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/dashboard/*"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
