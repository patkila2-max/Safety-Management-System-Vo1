import {
  LayoutDashboard, AlertTriangle, ShieldAlert, ClipboardList,
  Search, BookOpen, GraduationCap, HardHat, Scale, Siren,
  CheckSquare, Building2, ChevronLeft, ChevronRight, ShieldCheck
} from 'lucide-react';
import { ModuleId } from '../types';

interface NavItem {
  id: ModuleId;
  label: string;
  icon: React.ElementType;
  badge?: number;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
  { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
  { id: 'hazards', label: 'Hazard Register', icon: ShieldAlert },
  { id: 'permits', label: 'Permit to Work', icon: ClipboardList },
  { id: 'inspections', label: 'Inspections', icon: Search },
  { id: 'audits', label: 'Audits', icon: BookOpen },
  { id: 'training', label: 'Training & Competency', icon: GraduationCap },
  { id: 'ppe', label: 'PPE Management', icon: HardHat },
  { id: 'compliance', label: 'Legal Compliance', icon: Scale },
  { id: 'emergency', label: 'Emergency Records', icon: Siren },
  { id: 'corrective-actions', label: 'Corrective Actions', icon: CheckSquare },
  { id: 'contractors', label: 'Contractors', icon: Building2 },
];

interface SidebarProps {
  activeModule: ModuleId;
  onModuleChange: (module: ModuleId) => void;
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ activeModule, onModuleChange, collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={`${collapsed ? 'w-16' : 'w-64'} flex-shrink-0 bg-slate-900 text-white flex flex-col transition-all duration-300 ease-in-out`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-slate-700 flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <ShieldCheck size={18} className="text-white" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-bold text-white leading-tight">SafetyMS</p>
              <p className="text-xs text-slate-400 leading-tight">Enterprise Platform</p>
            </div>
          )}
        </div>
        <button
          onClick={onToggle}
          className="ml-auto flex-shrink-0 p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        <div className="space-y-1">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onModuleChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group ${
                  isActive
                    ? 'bg-red-600 text-white shadow-lg'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
                title={collapsed ? item.label : ''}
              >
                <Icon size={18} className="flex-shrink-0" />
                {!collapsed && (
                  <span className="truncate">{item.label}</span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="px-4 py-3 border-t border-slate-700">
          <p className="text-xs text-slate-500">ISO 45001 | ISO 14001</p>
          <p className="text-xs text-slate-600">v2.0 Enterprise</p>
        </div>
      )}
    </aside>
  );
}
