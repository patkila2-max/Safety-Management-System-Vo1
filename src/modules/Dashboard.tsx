import { useEffect, useState } from 'react';
import {
  AlertTriangle, ShieldAlert, ClipboardList, CheckSquare,
  TrendingDown, Activity, Users, BookOpen, Award, Building2,
  Flame, Zap, HardHat, Scale
} from 'lucide-react';
import KPICard from '../components/ui/KPICard';
import { supabase } from '../lib/supabase';
import StatusBadge from '../components/ui/StatusBadge';
import SeverityBadge from '../components/ui/SeverityBadge';
import { formatDateTime, formatDate } from '../types';

interface DashboardStats {
  totalIncidents: number;
  openHazards: number;
  activePermits: number;
  openCAPAs: number;
  overdueActions: number;
  trainingCompliance: number;
  auditScore: number;
  contractorCompliance: number;
  lti: number;
  nearMiss: number;
}

const MONTHLY_INCIDENTS = [
  { month: 'Jan', incidents: 3, nearMiss: 5 },
  { month: 'Feb', incidents: 2, nearMiss: 7 },
  { month: 'Mar', incidents: 4, nearMiss: 4 },
  { month: 'Apr', incidents: 3, nearMiss: 6 },
  { month: 'May', incidents: 1, nearMiss: 8 },
  { month: 'Jun', incidents: 2, nearMiss: 5 },
];

const DEPT_PERFORMANCE = [
  { name: 'Mining Ops', score: 74 },
  { name: 'Processing', score: 81 },
  { name: 'Engineering', score: 78 },
  { name: 'HSE', score: 96 },
  { name: 'Logistics', score: 85 },
  { name: 'Drill & Blast', score: 70 },
];

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalIncidents: 0, openHazards: 0, activePermits: 0, openCAPAs: 0,
    overdueActions: 0, trainingCompliance: 0, auditScore: 0,
    contractorCompliance: 0, lti: 0, nearMiss: 0
  });
  const [recentIncidents, setRecentIncidents] = useState<Array<{ id: string; incident_number: string; incident_type: string; severity_level: string; status: string; date_time: string; description: string }>>([]);
  const [openActions, setOpenActions] = useState<Array<{ id: string; action_number: string; description: string; priority: string; status: string; due_date: string | null }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [incidents, hazards, permits, capas, trainings, audits, contractors] = await Promise.all([
        supabase.from('incidents').select('id, incident_type, status, severity_level, date_time, description, incident_number').order('date_time', { ascending: false }),
        supabase.from('hazards').select('id, status').in('status', ['Open', 'In Progress', 'Overdue']),
        supabase.from('permits').select('id, permit_status').in('permit_status', ['Active', 'Approved']),
        supabase.from('corrective_actions').select('id, status, action_number, description, priority, due_date').order('created_at', { ascending: false }),
        supabase.from('trainings').select('id, status'),
        supabase.from('audits').select('id, status'),
        supabase.from('contractors').select('id, compliance_status'),
      ]);

      const incidentData = incidents.data ?? [];
      const hazardData = hazards.data ?? [];
      const permitData = permits.data ?? [];
      const capaData = capas.data ?? [];
      const trainingData = trainings.data ?? [];
      const auditData = audits.data ?? [];
      const contractorData = contractors.data ?? [];

      const completedTraining = trainingData.filter(t => t.status === 'Completed').length;
      const trainingCompliance = trainingData.length > 0 ? Math.round((completedTraining / trainingData.length) * 100) : 0;

      const completedAudits = auditData.filter(a => a.status === 'Completed').length;
      const auditScore = auditData.length > 0 ? Math.round((completedAudits / auditData.length) * 100) : 0;

      const compliantContractors = contractorData.filter(c => c.compliance_status === 'Compliant').length;
      const contractorCompliance = contractorData.length > 0 ? Math.round((compliantContractors / contractorData.length) * 100) : 0;

      const openCAPAs = capaData.filter(c => ['Open', 'In Progress', 'Overdue'].includes(c.status)).length;
      const overdueActions = capaData.filter(c => c.status === 'Overdue').length;

      setStats({
        totalIncidents: incidentData.length,
        openHazards: hazardData.length,
        activePermits: permitData.length,
        openCAPAs,
        overdueActions,
        trainingCompliance,
        auditScore,
        contractorCompliance,
        lti: incidentData.filter(i => i.incident_type === 'Lost Time Injury').length,
        nearMiss: incidentData.filter(i => i.incident_type === 'Near Miss').length,
      });

      setRecentIncidents(incidentData.slice(0, 5) as typeof recentIncidents);
      setOpenActions(capaData.filter(c => ['Open', 'In Progress', 'Overdue'].includes(c.status)).slice(0, 5) as typeof openActions);
      setLoading(false);
    }
    load();
  }, []);

  const maxMonthly = Math.max(...MONTHLY_INCIDENTS.map(m => m.incidents + m.nearMiss));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-10 h-10 border-2 border-red-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-5 text-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-lg font-bold">Safety Performance Dashboard</h2>
            <p className="text-slate-400 text-sm">April 2026 — All Sites Combined</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-400">0</p>
              <p className="text-xs text-slate-400">Fatalities YTD</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-400">{stats.lti}</p>
              <p className="text-xs text-slate-400">LTIs YTD</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-sky-400">{stats.nearMiss}</p>
              <p className="text-xs text-slate-400">Near Misses</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{stats.totalIncidents}</p>
              <p className="text-xs text-slate-400">Total Incidents</p>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <KPICard title="Total Incidents" value={stats.totalIncidents} icon={AlertTriangle}
          iconBg="bg-red-50" iconColor="text-red-600" trend="down" trendLabel="vs last month" />
        <KPICard title="Open Hazards" value={stats.openHazards} icon={ShieldAlert}
          iconBg="bg-orange-50" iconColor="text-orange-600" trend="neutral" trendLabel="stable" />
        <KPICard title="Active Permits" value={stats.activePermits} icon={ClipboardList}
          iconBg="bg-blue-50" iconColor="text-blue-600" />
        <KPICard title="Open CAPAs" value={stats.openCAPAs} icon={CheckSquare}
          iconBg="bg-amber-50" iconColor="text-amber-600"
          highlight={stats.overdueActions > 0} trend={stats.overdueActions > 0 ? 'up' : 'neutral'}
          trendLabel={stats.overdueActions > 0 ? `${stats.overdueActions} overdue` : 'On track'} />
        <KPICard title="Training Compliance" value={stats.trainingCompliance} unit="%" icon={Award}
          iconBg="bg-emerald-50" iconColor="text-emerald-600"
          trend={stats.trainingCompliance >= 80 ? 'down' : 'up'}
          trendLabel={stats.trainingCompliance >= 80 ? 'On target' : 'Below target'} />
        <KPICard title="Contractor Compliance" value={stats.contractorCompliance} unit="%" icon={Building2}
          iconBg="bg-slate-100" iconColor="text-slate-600" />
      </div>

      {/* Charts + Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Incident Trend Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 col-span-1 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Incident Trend</h3>
              <p className="text-xs text-slate-500">2026 Monthly Overview</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-500 inline-block" />Incidents</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-400 inline-block" />Near Miss</span>
            </div>
          </div>
          <div className="flex items-end gap-2 h-40">
            {MONTHLY_INCIDENTS.map(m => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex flex-col gap-0.5">
                  <div
                    className="w-full bg-red-500 rounded-t"
                    style={{ height: `${(m.incidents / maxMonthly) * 100}px` }}
                  />
                  <div
                    className="w-full bg-amber-400 rounded-t"
                    style={{ height: `${(m.nearMiss / maxMonthly) * 100}px` }}
                  />
                </div>
                <span className="text-xs text-slate-500">{m.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Department Performance */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Department Safety Score</h3>
          <div className="space-y-3">
            {DEPT_PERFORMANCE.map(dept => (
              <div key={dept.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-600 font-medium">{dept.name}</span>
                  <span className={`font-bold ${dept.score >= 85 ? 'text-emerald-600' : dept.score >= 75 ? 'text-amber-600' : 'text-red-600'}`}>
                    {dept.score}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${dept.score >= 85 ? 'bg-emerald-500' : dept.score >= 75 ? 'bg-amber-400' : 'bg-red-500'}`}
                    style={{ width: `${dept.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'LTIFR', value: '0.84', sub: 'per 1M hours', icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'TRIFR', value: '2.16', sub: 'per 1M hours', icon: Activity, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Hazard Closure %', value: '68%', sub: 'of open hazards', icon: ShieldAlert, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Audit Compliance', value: `${stats.auditScore}%`, sub: 'completed on time', icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-50' },
        ].map(kpi => (
          <div key={kpi.label} className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                <kpi.icon size={18} className={kpi.color} />
              </div>
              <div>
                <p className="text-xs text-slate-500">{kpi.label}</p>
                <p className="text-xl font-bold text-slate-900">{kpi.value}</p>
                <p className="text-xs text-slate-400">{kpi.sub}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Recent Incidents */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Incidents</h3>
            <span className="text-xs text-slate-400">{recentIncidents.length} records</span>
          </div>
          <div className="divide-y divide-slate-50">
            {recentIncidents.map(inc => (
              <div key={inc.id} className="px-5 py-3 flex items-start gap-3">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                  inc.severity_level === 'Critical' || inc.severity_level === 'Fatal' ? 'bg-red-500' :
                  inc.severity_level === 'High' ? 'bg-orange-500' :
                  inc.severity_level === 'Medium' ? 'bg-amber-400' : 'bg-emerald-400'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-slate-500">{inc.incident_number}</span>
                    <SeverityBadge level={inc.severity_level} />
                    <StatusBadge status={inc.status} />
                  </div>
                  <p className="text-xs text-slate-700 mt-0.5 truncate">{inc.description || inc.incident_type}</p>
                  <p className="text-xs text-slate-400">{formatDateTime(inc.date_time)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Open CAPAs */}
        <div className="bg-white rounded-xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Open Corrective Actions</h3>
            <span className="text-xs text-slate-400">{openActions.length} open</span>
          </div>
          <div className="divide-y divide-slate-50">
            {openActions.map(action => (
              <div key={action.id} className="px-5 py-3 flex items-start gap-3">
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                  action.priority === 'Critical' ? 'bg-red-500' :
                  action.priority === 'High' ? 'bg-orange-500' :
                  action.priority === 'Medium' ? 'bg-amber-400' : 'bg-emerald-400'
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-slate-500">{action.action_number}</span>
                    <StatusBadge status={action.status} />
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                      action.priority === 'Critical' ? 'bg-red-100 text-red-700' :
                      action.priority === 'High' ? 'bg-orange-100 text-orange-700' : 'bg-amber-100 text-amber-700'
                    }`}>{action.priority}</span>
                  </div>
                  <p className="text-xs text-slate-700 mt-0.5 line-clamp-1">{action.description}</p>
                  <p className="text-xs text-slate-400">Due: {formatDate(action.due_date)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk Heat Map */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h3 className="text-sm font-bold text-slate-900 mb-4">Risk Matrix Heat Map</h3>
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            <div className="flex gap-1 mb-1">
              <div className="w-24 flex-shrink-0" />
              {['Rare (1)', 'Unlikely (2)', 'Possible (3)', 'Likely (4)', 'Almost Certain (5)'].map(l => (
                <div key={l} className="flex-1 text-center text-xs text-slate-500 min-w-12">{l}</div>
              ))}
            </div>
            {[
              { label: 'Catastrophic (5)', scores: [5, 10, 15, 20, 25] },
              { label: 'Major (4)', scores: [4, 8, 12, 16, 20] },
              { label: 'Moderate (3)', scores: [3, 6, 9, 12, 15] },
              { label: 'Minor (2)', scores: [2, 4, 6, 8, 10] },
              { label: 'Negligible (1)', scores: [1, 2, 3, 4, 5] },
            ].map(row => (
              <div key={row.label} className="flex gap-1 mb-1">
                <div className="w-24 flex-shrink-0 text-xs text-slate-500 flex items-center">{row.label}</div>
                {row.scores.map(score => {
                  const bg = score >= 20 ? 'bg-red-600 text-white' : score >= 12 ? 'bg-orange-400 text-white' :
                    score >= 6 ? 'bg-amber-300 text-slate-800' : 'bg-emerald-200 text-slate-800';
                  return (
                    <div key={score} className={`flex-1 min-w-12 h-10 flex items-center justify-center rounded text-xs font-bold ${bg}`}>
                      {score}
                    </div>
                  );
                })}
              </div>
            ))}
            <div className="flex gap-4 mt-3">
              {[
                { label: 'Low (1–5)', color: 'bg-emerald-200' },
                { label: 'Medium (6–11)', color: 'bg-amber-300' },
                { label: 'High (12–19)', color: 'bg-orange-400' },
                { label: 'Critical (20–25)', color: 'bg-red-600' },
              ].map(l => (
                <div key={l.label} className="flex items-center gap-1.5 text-xs text-slate-600">
                  <div className={`w-4 h-4 rounded ${l.color}`} />
                  {l.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Module Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Flame, label: 'Emergency Events YTD', value: '4', color: 'text-red-600', bg: 'bg-red-50' },
          { icon: Users, label: 'Workforce Trained', value: '87%', color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { icon: HardHat, label: 'PPE Compliance', value: '91%', color: 'text-blue-600', bg: 'bg-blue-50' },
          { icon: Scale, label: 'Legal Register Items', value: '8', color: 'text-slate-600', bg: 'bg-slate-100' },
          { icon: Zap, label: 'Electrical Permits', value: '12', color: 'text-yellow-600', bg: 'bg-yellow-50' },
          { icon: BookOpen, label: 'Audits Completed', value: '4', color: 'text-blue-600', bg: 'bg-blue-50' },
          { icon: Activity, label: 'Inspections YTD', value: '8', color: 'text-orange-600', bg: 'bg-orange-50' },
          { icon: Building2, label: 'Active Contractors', value: '4', color: 'text-slate-600', bg: 'bg-slate-100' },
        ].map(item => (
          <div key={item.label} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg ${item.bg} flex items-center justify-center flex-shrink-0`}>
              <item.icon size={18} className={item.color} />
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{item.value}</p>
              <p className="text-xs text-slate-500">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
