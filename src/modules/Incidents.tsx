import { useEffect, useState } from 'react';
import { supabase, Incident } from '../lib/supabase';
import Table from '../components/ui/Table';
import StatusBadge from '../components/ui/StatusBadge';
import SeverityBadge from '../components/ui/SeverityBadge';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { formatDateTime } from '../types';
import { AlertTriangle, Clock, CheckCircle, XCircle } from 'lucide-react';

const INCIDENT_TYPES = ['Near Miss', 'First Aid', 'Medical Treatment', 'Lost Time Injury', 'Fatality', 'Property Damage', 'Environmental', 'Fire', 'Spill'];
const SEVERITY_LEVELS = ['Low', 'Medium', 'High', 'Critical', 'Fatal'];
const STATUSES = ['Reported', 'Under Investigation', 'Root Cause Analysis', 'Corrective Action', 'Verification', 'Closed'];

const EMPTY_FORM = {
  incident_type: 'Near Miss', date_time: new Date().toISOString().slice(0, 16),
  severity_level: 'Low', injured_person: '', description: '', immediate_cause: '',
  root_cause: '', corrective_action: '', status: 'Reported',
};

export default function Incidents() {
  const [data, setData] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState<Incident | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  async function load() {
    setLoading(true);
    const { data: d } = await supabase
      .from('incidents')
      .select('*, locations(site_name), departments(department_name)')
      .order('date_time', { ascending: false });
    setData((d ?? []) as Incident[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave() {
    setSaving(true);
    const count = data.length + 1;
    const incident_number = `INC-${new Date().getFullYear()}-${String(count + 20).padStart(3, '0')}`;
    await supabase.from('incidents').insert([{ ...form, incident_number, date_time: new Date(form.date_time).toISOString() }]);
    await load();
    setModalOpen(false);
    setForm({ ...EMPTY_FORM });
    setSaving(false);
  }

  const filtered = data.filter(d =>
    filter === '' ||
    d.incident_number.toLowerCase().includes(filter.toLowerCase()) ||
    d.incident_type.toLowerCase().includes(filter.toLowerCase()) ||
    d.description.toLowerCase().includes(filter.toLowerCase())
  );

  const stats = {
    open: data.filter(d => d.status !== 'Closed').length,
    closed: data.filter(d => d.status === 'Closed').length,
    critical: data.filter(d => ['High', 'Critical', 'Fatal'].includes(d.severity_level)).length,
    lti: data.filter(d => d.incident_type === 'Lost Time Injury').length,
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Incidents', value: data.length, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Under Investigation', value: stats.open, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Closed', value: stats.closed, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'High Severity', value: stats.critical, icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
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

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-5 border-b border-slate-100">
          <PageHeader title="Incident Register" count={filtered.length} onAdd={() => setModalOpen(true)} addLabel="Report Incident">
            <input
              value={filter}
              onChange={e => setFilter(e.target.value)}
              placeholder="Search incidents..."
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 w-56"
            />
          </PageHeader>
        </div>
        <Table
          loading={loading}
          data={filtered}
          columns={[
            { header: 'Incident #', render: r => <span className="font-mono text-xs font-semibold text-slate-700">{r.incident_number}</span> },
            { header: 'Type', accessor: 'incident_type' },
            { header: 'Date / Time', render: r => <span className="text-xs">{formatDateTime(r.date_time)}</span> },
            { header: 'Severity', render: r => <SeverityBadge level={r.severity_level} /> },
            { header: 'Status', render: r => <StatusBadge status={r.status} /> },
            {
              header: 'Description',
              render: r => <span className="text-xs text-slate-600 line-clamp-1 max-w-xs">{r.description || '—'}</span>
            },
            {
              header: 'Action',
              render: r => (
                <button
                  onClick={() => { setSelected(r); setDetailOpen(true); }}
                  className="text-xs text-red-600 hover:text-red-800 font-medium hover:underline"
                >
                  View
                </button>
              ),
            },
          ]}
        />
      </div>

      {/* New Incident Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Report New Incident">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Incident Type *</label>
              <select value={form.incident_type} onChange={e => setForm(f => ({ ...f, incident_type: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {INCIDENT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Severity Level *</label>
              <select value={form.severity_level} onChange={e => setForm(f => ({ ...f, severity_level: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {SEVERITY_LEVELS.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Date & Time *</label>
            <input type="datetime-local" value={form.date_time} onChange={e => setForm(f => ({ ...f, date_time: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Injured Person (if applicable)</label>
            <input value={form.injured_person} onChange={e => setForm(f => ({ ...f, injured_person: e.target.value }))}
              placeholder="Full name or N/A"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Incident Description *</label>
            <textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Describe what happened..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Immediate Cause</label>
            <textarea rows={2} value={form.immediate_cause} onChange={e => setForm(f => ({ ...f, immediate_cause: e.target.value }))}
              placeholder="What directly caused the incident?"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Root Cause</label>
            <textarea rows={2} value={form.root_cause} onChange={e => setForm(f => ({ ...f, root_cause: e.target.value }))}
              placeholder="Underlying root cause..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Corrective Action</label>
            <textarea rows={2} value={form.corrective_action} onChange={e => setForm(f => ({ ...f, corrective_action: e.target.value }))}
              placeholder="Actions taken or planned..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
              {STATUSES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
              {saving ? 'Saving...' : 'Submit Incident'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Detail Modal */}
      <Modal open={detailOpen && !!selected} onClose={() => setDetailOpen(false)} title={`Incident Details — ${selected?.incident_number}`}>
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <SeverityBadge level={selected.severity_level} />
              <StatusBadge status={selected.status} />
              <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">{selected.incident_type}</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-xs text-slate-500 font-semibold mb-1">Date & Time</p><p className="text-slate-800">{formatDateTime(selected.date_time)}</p></div>
              <div><p className="text-xs text-slate-500 font-semibold mb-1">Injured Person</p><p className="text-slate-800">{selected.injured_person || 'None'}</p></div>
            </div>
            {[
              { label: 'Description', value: selected.description },
              { label: 'Immediate Cause', value: selected.immediate_cause },
              { label: 'Root Cause', value: selected.root_cause },
              { label: 'Corrective Action', value: selected.corrective_action },
            ].map(field => field.value ? (
              <div key={field.label} className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs font-semibold text-slate-500 mb-1">{field.label}</p>
                <p className="text-sm text-slate-800">{field.value}</p>
              </div>
            ) : null)}
          </div>
        )}
      </Modal>
    </div>
  );
}
