import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { API_BASE_URL, KARNATAKA_DISTRICTS } from './config';
import LandingPage from './components/shared/LandingPage';
import MainLayout from './layout/MainLayout';
import FarmerDashboard from './components/farmer/FarmerDashboard';
import ResearcherDashboardShell from './components/researcher/ResearcherDashboardShell';
import GuestDashboardShell from './components/guest/GuestDashboardShell';
import AgroEyeDashboard from './components/AgroEyeDashboard';





import FarmerSignup from './components/auth/FarmerSignup';
import FarmerLogin from './components/auth/FarmerLogin';
import ResearcherSignup from './components/auth/ResearcherSignup';
import ResearcherLogin from './components/auth/ResearcherLogin';
import { useAuth } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';

function App() {
  const [districts, setDistricts] = useState(KARNATAKA_DISTRICTS);
  const { login, signup, authError } = useAuth();

  useEffect(() => {
    const fetchDistricts = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/districts`);
        setDistricts(response.data.districts || []);
      } catch (error) {
        console.error('Error fetching districts:', error);
      }
    };

    fetchDistricts();
  }, []);

  const handleLogin = async (role, creds) => login(role, creds);
  const handleSignup = async (role, creds) => signup(role, creds);

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route
          path="/"
          element={
            <LandingPage
              onLogin={handleLogin}
              onSignup={handleSignup}
              authError={authError}
            />
          }
        />

        <Route path="/farmer/signup" element={<FarmerSignup />} />
        <Route path="/farmer/login" element={<FarmerLogin />} />
        <Route
          path="/farmer"
          element={
            <ProtectedRoute allowedRoles={['farmer']}>
              <FarmerDashboard districts={districts} apiBaseUrl={API_BASE_URL} />
            </ProtectedRoute>
          }
        />

        <Route path="/researcher/signup" element={<ResearcherSignup />} />
        <Route path="/researcher/login" element={<ResearcherLogin />} />
        <Route
          path="/researcher"
          element={
            <ProtectedRoute allowedRoles={['researcher']}>
              <ResearcherDashboardShell districts={districts} apiBaseUrl={API_BASE_URL} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/guest"
          element={
            <ProtectedRoute allowedRoles={['guest']}>
              <GuestDashboardShell />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agro-eye"
          element={
            <ProtectedRoute allowedRoles={['farmer', 'researcher', 'guest']}>
              <AgroEyeDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/satellite-health" element={<Navigate to="/agro-eye" replace />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
