import { useEffect, useState } from 'react';
import { supabase, Audit } from '../lib/supabase';
import Table from '../components/ui/Table';
import StatusBadge from '../components/ui/StatusBadge';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { formatDate } from '../types';
import { BookOpen, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const AUDIT_TYPES = ['Internal', 'External', 'Regulatory', 'ISO 45001', 'ISO 14001', 'Pre-startup', 'Process', 'System'];
const STATUSES = ['Planned', 'In Progress', 'Completed', 'Cancelled'];
const CAPA_STATUSES = ['Pending', 'In Progress', 'Completed', 'Overdue'];

const EMPTY_FORM = {
  audit_type: 'Internal', auditor: '', audit_date: new Date().toISOString().split('T')[0],
  scope: '', findings: '', non_conformances: 0, observations: 0,
  capa_status: 'Pending', status: 'Planned',
};

export default function Audits() {
  const [data, setData] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  async function load() {
    setLoading(true);
    const { data: d } = await supabase
      .from('audits')
      .select('*, locations(site_name), departments(department_name)')
      .order('audit_date', { ascending: false });
    setData((d ?? []) as Audit[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave() {
    setSaving(true);
    const count = data.length + 1;
    const audit_number = `AUD-${new Date().getFullYear()}-${String(count + 10).padStart(3, '0')}`;
    await supabase.from('audits').insert([{
      ...form,
      audit_number,
      non_conformances: Number(form.non_conformances),
      observations: Number(form.observations),
    }]);
    await load();
    setModalOpen(false);
    setForm({ ...EMPTY_FORM });
    setSaving(false);
  }

  const filtered = data.filter(d =>
    filter === '' ||
    d.audit_number.toLowerCase().includes(filter.toLowerCase()) ||
    d.audit_type.toLowerCase().includes(filter.toLowerCase()) ||
    d.auditor.toLowerCase().includes(filter.toLowerCase())
  );

  const totalNCs = data.reduce((a, d) => a + d.non_conformances, 0);
  const totalObs = data.reduce((a, d) => a + d.observations, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Audits', value: data.length, icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Completed', value: data.filter(d => d.status === 'Completed').length, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Non-Conformances', value: totalNCs, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Observations', value: totalObs, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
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
          <PageHeader title="Audit Register" count={filtered.length} onAdd={() => setModalOpen(true)} addLabel="Plan Audit">
            <input value={filter} onChange={e => setFilter(e.target.value)}
              placeholder="Search audits..."
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 w-56" />
          </PageHeader>
        </div>
        <Table
          loading={loading}
          data={filtered}
          columns={[
            { header: 'Audit #', render: r => <span className="font-mono text-xs font-semibold text-slate-700">{r.audit_number}</span> },
            { header: 'Type', accessor: 'audit_type' },
            { header: 'Auditor', accessor: 'auditor' },
            { header: 'Date', render: r => <span className="text-xs">{formatDate(r.audit_date)}</span> },
            { header: 'Scope', render: r => <span className="text-xs text-slate-600 line-clamp-1 max-w-xs">{r.scope || '—'}</span> },
            {
              header: 'NCs / Obs',
              render: r => (
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold ${r.non_conformances > 0 ? 'text-red-600' : 'text-slate-400'}`}>{r.non_conformances} NC</span>
                  <span className="text-xs text-slate-400">|</span>
                  <span className="text-xs text-amber-600">{r.observations} Obs</span>
                </div>
              )
            },
            { header: 'CAPA', render: r => <StatusBadge status={r.capa_status} /> },
            { header: 'Status', render: r => <StatusBadge status={r.status} /> },
          ]}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Plan New Audit">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Audit Type *</label>
              <select value={form.audit_type} onChange={e => setForm(f => ({ ...f, audit_type: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {AUDIT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Audit Date *</label>
              <input type="date" value={form.audit_date} onChange={e => setForm(f => ({ ...f, audit_date: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Lead Auditor *</label>
            <input value={form.auditor} onChange={e => setForm(f => ({ ...f, auditor: e.target.value }))}
              placeholder="Auditor name / organization"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Audit Scope</label>
            <textarea rows={2} value={form.scope} onChange={e => setForm(f => ({ ...f, scope: e.target.value }))}
              placeholder="Define the scope of this audit..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Findings</label>
            <textarea rows={3} value={form.findings} onChange={e => setForm(f => ({ ...f, findings: e.target.value }))}
              placeholder="Audit findings and summary..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Non-Conformances</label>
              <input type="number" min={0} value={form.non_conformances} onChange={e => setForm(f => ({ ...f, non_conformances: Number(e.target.value) }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Observations</label>
              <input type="number" min={0} value={form.observations} onChange={e => setForm(f => ({ ...f, observations: Number(e.target.value) }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">CAPA Status</label>
              <select value={form.capa_status} onChange={e => setForm(f => ({ ...f, capa_status: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {CAPA_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Audit Status</label>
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
              {saving ? 'Saving...' : 'Create Audit'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
