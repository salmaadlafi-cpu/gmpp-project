import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import MachinesPage from './pages/MachinesPage';
import InterventionsPage from './pages/InterventionsPage';
import PlanningPage from './pages/PlanningPage';
import TechniciensPage from './pages/TechniciensPage';
import RapportsPage from './pages/RapportsPage';
import PointsMaintenancePage from './pages/PointsMaintenancePage';

function AppRoutes() {
  const { user } = useAuth();

  if (!user) return <LoginPage />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/machines" element={<MachinesPage />} />
        <Route path="/points-maintenance" element={<PointsMaintenancePage />} />
        <Route path="/interventions" element={<InterventionsPage />} />
        <Route path="/planning" element={<PlanningPage />} />
        <Route path="/techniciens" element={<TechniciensPage />} />
        <Route path="/rapports" element={<RapportsPage />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
