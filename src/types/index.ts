export type ModuleId =
  | 'dashboard'
  | 'incidents'
  | 'hazards'
  | 'permits'
  | 'inspections'
  | 'audits'
  | 'training'
  | 'ppe'
  | 'compliance'
  | 'emergency'
  | 'corrective-actions'
  | 'contractors';

export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Critical' | 'Fatal';
export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export const SEVERITY_COLORS: Record<string, string> = {
  Low: 'bg-emerald-100 text-emerald-800',
  Medium: 'bg-amber-100 text-amber-800',
  High: 'bg-orange-100 text-orange-800',
  Critical: 'bg-red-100 text-red-800',
  Fatal: 'bg-red-900 text-white',
};

export const STATUS_COLORS: Record<string, string> = {
  Active: 'bg-emerald-100 text-emerald-800',
  Compliant: 'bg-emerald-100 text-emerald-800',
  Approved: 'bg-emerald-100 text-emerald-800',
  Completed: 'bg-emerald-100 text-emerald-800',
  Closed: 'bg-slate-100 text-slate-700',
  Resolved: 'bg-slate-100 text-slate-700',
  Verified: 'bg-slate-100 text-slate-700',
  Pending: 'bg-amber-100 text-amber-800',
  Scheduled: 'bg-blue-100 text-blue-800',
  'In Progress': 'bg-blue-100 text-blue-800',
  Open: 'bg-blue-100 text-blue-800',
  Reported: 'bg-sky-100 text-sky-800',
  'Under Investigation': 'bg-orange-100 text-orange-800',
  'Root Cause Analysis': 'bg-orange-100 text-orange-800',
  'Corrective Action': 'bg-amber-100 text-amber-800',
  Verification: 'bg-purple-100 text-purple-800',
  Overdue: 'bg-red-100 text-red-800',
  Expired: 'bg-red-100 text-red-800',
  'Non-Compliant': 'bg-red-100 text-red-800',
  'Under Review': 'bg-amber-100 text-amber-800',
  Suspended: 'bg-red-100 text-red-800',
  Rejected: 'bg-red-100 text-red-800',
  Cancelled: 'bg-slate-100 text-slate-700',
};

export const RISK_MATRIX: Record<number, RiskLevel> = {
  1: 'Low', 2: 'Low', 3: 'Low', 4: 'Low',
  5: 'Low', 6: 'Medium', 8: 'Medium', 9: 'Medium',
  10: 'High', 12: 'High', 15: 'Critical', 16: 'Critical',
  20: 'Critical', 25: 'Critical',
};

export function getRiskLevel(score: number): RiskLevel {
  if (score <= 4) return 'Low';
  if (score <= 9) return 'Medium';
  if (score <= 15) return 'High';
  return 'Critical';
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
