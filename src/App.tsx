import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/Login';
import ProfileSetup from './pages/ProfileSetup';
import { ModuleId } from './types';
import Dashboard from './modules/Dashboard';
import Incidents from './modules/Incidents';
import Hazards from './modules/Hazards';
import Permits from './modules/Permits';
import Inspections from './modules/Inspections';
import Audits from './modules/Audits';
import Training from './modules/Training';
import PPE from './modules/PPE';
import Compliance from './modules/Compliance';
import Emergency from './modules/Emergency';
import CorrectiveActions from './modules/CorrectiveActions';
import Contractors from './modules/Contractors';

const MODULE_COMPONENTS: Record<ModuleId, React.ComponentType> = {
  dashboard: Dashboard,
  incidents: Incidents,
  hazards: Hazards,
  permits: Permits,
  inspections: Inspections,
  audits: Audits,
  training: Training,
  ppe: PPE,
  compliance: Compliance,
  emergency: Emergency,
  'corrective-actions': CorrectiveActions,
  contractors: Contractors,
};

export default function App() {
  const { user, profile, loading } = useAuth();
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [isSignUp, setIsSignUp] = useState(false);
  const [skipProfile, setSkipProfile] = useState(false);
  const ActiveComponent = MODULE_COMPONENTS[activeModule];

  // Show loading for maximum 3 seconds, then default to login
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full" />
          <p className="text-slate-300 text-sm">Loading SafetyMS...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage isSignUp={isSignUp} setIsSignUp={setIsSignUp} />;
  }

  if (!skipProfile && !profile?.full_name) {
    return <ProfileSetup onComplete={() => setSkipProfile(true)} />;
  }

  return (
    <Layout activeModule={activeModule} onModuleChange={setActiveModule}>
      <ActiveComponent />
    </Layout>
  );
}
