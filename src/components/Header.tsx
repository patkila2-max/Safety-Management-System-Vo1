import { useState } from 'react';
import { Bell, User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ModuleId } from '../types';

const MODULE_TITLES: Record<ModuleId, { title: string; subtitle: string }> = {
  dashboard: { title: 'Executive Dashboard', subtitle: 'Safety performance overview and KPI monitoring' },
  incidents: { title: 'Incident Management', subtitle: 'Report, investigate, and close safety incidents' },
  hazards: { title: 'Hazard Register', subtitle: 'Identify, assess, and control workplace hazards' },
  permits: { title: 'Permit to Work', subtitle: 'Control high-risk work activities with formal permits' },
  inspections: { title: 'Safety Inspections', subtitle: 'Schedule and conduct workplace safety inspections' },
  audits: { title: 'Safety Audits', subtitle: 'Plan and execute internal and external safety audits' },
  training: { title: 'Training & Competency', subtitle: 'Manage employee training and certification records' },
  ppe: { title: 'PPE Management', subtitle: 'Track personal protective equipment inventory and usage' },
  compliance: { title: 'Legal Compliance Register', subtitle: 'Monitor regulatory and legal compliance obligations' },
  emergency: { title: 'Emergency Records', subtitle: 'Log and review emergency response activations' },
  'corrective-actions': { title: 'Corrective Actions (CAPA)', subtitle: 'Track and close corrective and preventive actions' },
  contractors: { title: 'Contractor Management', subtitle: 'Monitor contractor compliance and safety performance' },
};

interface HeaderProps {
  activeModule: ModuleId;
}

export default function Header({ activeModule }: HeaderProps) {
  const { profile, signOut } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { title, subtitle } = MODULE_TITLES[activeModule];
  const today = new Date().toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  async function handleSignOut() {
    await signOut();
  }

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center px-6 flex-shrink-0">
      <div className="flex-1 min-w-0">
        <h1 className="text-lg font-bold text-slate-900 leading-tight truncate">{title}</h1>
        <p className="text-xs text-slate-500 hidden sm:block">{subtitle}</p>
      </div>
      <div className="flex items-center gap-4 ml-4">
        <p className="text-xs text-slate-400 hidden lg:block">{today}</p>
        <button className="relative p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors">
          <Bell size={18} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        <button className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors">
          <Settings size={18} />
        </button>
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 pl-2 border-l border-slate-200 hover:bg-slate-50 rounded-lg px-2 py-1 transition-colors"
          >
            <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
              <User size={15} className="text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-slate-800 leading-tight max-w-24 truncate">{profile?.full_name || 'User'}</p>
              <p className="text-xs text-slate-400 leading-tight">Super Admin</p>
            </div>
            <ChevronDown size={14} className="text-slate-400" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg z-50 min-w-48">
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-900">{profile?.full_name || 'User'}</p>
                <p className="text-xs text-slate-500">{profile?.email || 'user@example.com'}</p>
              </div>
              <button
                onClick={handleSignOut}
                className="w-full px-4 py-2 text-left text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
