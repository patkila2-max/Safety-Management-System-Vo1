import { useEffect, useState } from 'react';
import { supabase, CorrectiveAction } from '../lib/supabase';
import Table from '../components/ui/Table';
import StatusBadge from '../components/ui/StatusBadge';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { formatDate } from '../types';
import { CheckSquare, Clock, AlertTriangle, XCircle } from 'lucide-react';

const SOURCE_TYPES = ['Incident', 'Hazard', 'Audit', 'Inspection', 'Emergency', 'Observation'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const STATUSES = ['Open', 'In Progress', 'Completed', 'Verified', 'Overdue', 'Cancelled'];

const EMPTY_FORM = {
  source_type: 'Incident', description: '', due_date: '',
  priority: 'Medium', status: 'Open',
};

const PRIORITY_COLOR: Record<string, string> = {
  Low: 'bg-emerald-100 text-emerald-800',
  Medium: 'bg-amber-100 text-amber-800',
  High: 'bg-orange-100 text-orange-800',
  Critical: 'bg-red-100 text-red-800',
};

export default function CorrectiveActions() {
  const [data, setData] = useState<CorrectiveAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  async function load() {
    setLoading(true);
    const { data: d } = await supabase
      .from('corrective_actions')
      .select('*')
      .order('created_at', { ascending: false });
    setData((d ?? []) as CorrectiveAction[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave() {
    setSaving(true);
    const count = data.length + 1;
    const action_number = `CA-${new Date().getFullYear()}-${String(count + 20).padStart(3, '0')}`;
    await supabase.from('corrective_actions').insert([{
      ...form,
      action_number,
      due_date: form.due_date || null,
    }]);
    await load();
    setModalOpen(false);
    setForm({ ...EMPTY_FORM });
    setSaving(false);
  }

  const filtered = data.filter(d => {
    const textMatch = filter === '' ||
      d.action_number.toLowerCase().includes(filter.toLowerCase()) ||
      d.description.toLowerCase().includes(filter.toLowerCase()) ||
      d.source_type.toLowerCase().includes(filter.toLowerCase());
    const statusMatch = filterStatus === '' || d.status === filterStatus;
    return textMatch && statusMatch;
  });

  const stats = {
    open: data.filter(d => ['Open', 'In Progress'].includes(d.status)).length,
    overdue: data.filter(d => d.status === 'Overdue').length,
    completed: data.filter(d => ['Completed', 'Verified'].includes(d.status)).length,
    critical: data.filter(d => d.priority === 'Critical' && d.status !== 'Completed' && d.status !== 'Verified' && d.status !== 'Cancelled').length,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Open Actions', value: stats.open, icon: CheckSquare, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Overdue', value: stats.overdue, icon: Clock, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Critical Priority', value: stats.critical, icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Completed', value: stats.completed, icon: XCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>
              <s.icon size={20} className={s.color} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-5 border-b border-slate-100">
          <PageHeader title="CAPA Register" count={filtered.length} onAdd={() => setModalOpen(true)} addLabel="New Action">
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
              <option value="">All Statuses</option>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
            <input value={filter} onChange={e => setFilter(e.target.value)}
              placeholder="Search actions..."
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 w-48" />
          </PageHeader>
        </div>
        <Table
          loading={loading}
          data={filtered}
          columns={[
            { header: 'Action #', render: r => <span className="font-mono text-xs font-semibold text-slate-700">{r.action_number}</span> },
            { header: 'Source', render: r => (
              <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-medium">{r.source_type}</span>
            )},
            { header: 'Description', render: r => <span className="text-xs text-slate-700 line-clamp-2 max-w-xs">{r.description}</span> },
            { header: 'Priority', render: r => (
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${PRIORITY_COLOR[r.priority] ?? 'bg-slate-100 text-slate-700'}`}>
                {r.priority}
              </span>
            )},
            { header: 'Due Date', render: r => {
              if (!r.due_date) return <span className="text-xs text-slate-400">—</span>;
              const overdue = new Date(r.due_date) < new Date() && !['Completed', 'Verified', 'Cancelled'].includes(r.status);
              return <span className={`text-xs ${overdue ? 'text-red-600 font-bold' : 'text-slate-600'}`}>{formatDate(r.due_date)}</span>;
            }},
            { header: 'Status', render: r => <StatusBadge status={r.status} /> },
          ]}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Corrective Action">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Source Type *</label>
              <select value={form.source_type} onChange={e => setForm(f => ({ ...f, source_type: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {SOURCE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Priority *</label>
              <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {PRIORITIES.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Action Description *</label>
            <textarea rows={4} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Describe the corrective or preventive action required..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Due Date</label>
              <input type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700">Cancel</button>
            <button onClick={handleSave} disabled={saving}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
              {saving ? 'Saving...' : 'Create Action'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
