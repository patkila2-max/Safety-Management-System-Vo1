import { useEffect, useState } from 'react';
import { supabase, Inspection } from '../lib/supabase';
import Table from '../components/ui/Table';
import StatusBadge from '../components/ui/StatusBadge';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { formatDate } from '../types';
import { Search, CheckCircle, AlertTriangle, Calendar } from 'lucide-react';

const INSPECTION_TYPES = ['General', 'Fire Safety', 'Equipment', 'Electrical', 'Chemical', 'PPE', 'Housekeeping', 'Emergency', 'Environmental', 'Process'];
const STATUSES = ['Scheduled', 'In Progress', 'Completed', 'Cancelled'];

const EMPTY_FORM = {
  inspection_type: 'General', inspection_date: new Date().toISOString().split('T')[0],
  findings: '', score: 0, non_conformances: 0, status: 'Scheduled', next_inspection_date: '',
};

const SCORE_COLOR = (score: number) => {
  if (score >= 90) return 'text-emerald-600 font-bold';
  if (score >= 75) return 'text-amber-600 font-bold';
  if (score > 0) return 'text-red-600 font-bold';
  return 'text-slate-400';
};

export default function Inspections() {
  const [data, setData] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  async function load() {
    setLoading(true);
    const { data: d } = await supabase
      .from('inspections')
      .select('*, locations(site_name), departments(department_name)')
      .order('inspection_date', { ascending: false });
    setData((d ?? []) as Inspection[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave() {
    setSaving(true);
    const count = data.length + 1;
    const inspection_number = `INSP-${new Date().getFullYear()}-${String(count + 10).padStart(3, '0')}`;
    await supabase.from('inspections').insert([{
      ...form,
      inspection_number,
      score: Number(form.score),
      non_conformances: Number(form.non_conformances),
      next_inspection_date: form.next_inspection_date || null,
    }]);
    await load();
    setModalOpen(false);
    setForm({ ...EMPTY_FORM });
    setSaving(false);
  }

  const filtered = data.filter(d =>
    filter === '' ||
    d.inspection_number.toLowerCase().includes(filter.toLowerCase()) ||
    d.inspection_type.toLowerCase().includes(filter.toLowerCase())
  );

  const avgScore = data.filter(d => d.score > 0).reduce((acc, d) => acc + d.score, 0) / (data.filter(d => d.score > 0).length || 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Inspections', value: data.length, icon: Search, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Completed', value: data.filter(d => d.status === 'Completed').length, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Non-Conformances', value: data.reduce((a, d) => a + d.non_conformances, 0), icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Avg Score', value: `${Math.round(avgScore)}%`, icon: Calendar, color: 'text-amber-600', bg: 'bg-amber-50' },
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
          <PageHeader title="Inspection Register" count={filtered.length} onAdd={() => setModalOpen(true)} addLabel="New Inspection">
            <input value={filter} onChange={e => setFilter(e.target.value)}
              placeholder="Search inspections..."
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 w-56" />
          </PageHeader>
        </div>
        <Table
          loading={loading}
          data={filtered}
          columns={[
            { header: 'Inspection #', render: r => <span className="font-mono text-xs font-semibold text-slate-700">{r.inspection_number}</span> },
            { header: 'Type', accessor: 'inspection_type' },
            { header: 'Date', render: r => <span className="text-xs">{formatDate(r.inspection_date)}</span> },
            {
              header: 'Score',
              render: r => (
                <div className="flex items-center gap-2">
                  <span className={`text-sm ${SCORE_COLOR(r.score)}`}>{r.score > 0 ? `${r.score}%` : '—'}</span>
                  {r.score > 0 && (
                    <div className="w-16 bg-slate-100 rounded-full h-1.5">
                      <div className={`h-1.5 rounded-full ${r.score >= 90 ? 'bg-emerald-500' : r.score >= 75 ? 'bg-amber-400' : 'bg-red-500'}`}
                        style={{ width: `${r.score}%` }} />
                    </div>
                  )}
                </div>
              )
            },
            {
              header: 'Non-Conform.',
              render: r => r.non_conformances > 0 ? (
                <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">{r.non_conformances}</span>
              ) : <span className="text-xs text-slate-400">0</span>
            },
            { header: 'Next Inspection', render: r => <span className="text-xs">{formatDate(r.next_inspection_date)}</span> },
            { header: 'Status', render: r => <StatusBadge status={r.status} /> },
          ]}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Schedule New Inspection">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Inspection Type *</label>
              <select value={form.inspection_type} onChange={e => setForm(f => ({ ...f, inspection_type: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {INSPECTION_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Inspection Date *</label>
              <input type="date" value={form.inspection_date} onChange={e => setForm(f => ({ ...f, inspection_date: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Findings</label>
            <textarea rows={4} value={form.findings} onChange={e => setForm(f => ({ ...f, findings: e.target.value }))}
              placeholder="Inspection findings and observations..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Score (0–100)</label>
              <input type="number" min={0} max={100} value={form.score} onChange={e => setForm(f => ({ ...f, score: Number(e.target.value) }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Non-Conformances</label>
              <input type="number" min={0} value={form.non_conformances} onChange={e => setForm(f => ({ ...f, non_conformances: Number(e.target.value) }))}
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
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Next Inspection Date</label>
            <input type="date" value={form.next_inspection_date} onChange={e => setForm(f => ({ ...f, next_inspection_date: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700">Cancel</button>
            <button onClick={handleSave} disabled={saving}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Inspection'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
