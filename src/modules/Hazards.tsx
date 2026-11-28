import { useEffect, useState } from 'react';
import { supabase, Hazard } from '../lib/supabase';
import Table from '../components/ui/Table';
import StatusBadge from '../components/ui/StatusBadge';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { formatDate, getRiskLevel } from '../types';
import { ShieldAlert, AlertOctagon, TrendingDown, CheckCircle } from 'lucide-react';

const CATEGORIES = ['Physical', 'Chemical', 'Biological', 'Ergonomic', 'Psychosocial', 'Environmental', 'Mechanical', 'Electrical', 'Fire', 'Radiation'];
const STATUSES = ['Open', 'In Progress', 'Closed', 'Overdue'];
const EMPTY_FORM = {
  hazard_title: '', category: 'Physical', description: '', area: '',
  likelihood: 3, consequence: 3, status: 'Open', due_date: '',
};

const RISK_CELL_COLOR = (score: number) => {
  if (score >= 20) return 'bg-red-100 text-red-800';
  if (score >= 12) return 'bg-orange-100 text-orange-800';
  if (score >= 6) return 'bg-amber-100 text-amber-800';
  return 'bg-emerald-100 text-emerald-800';
};

export default function Hazards() {
  const [data, setData] = useState<Hazard[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  async function load() {
    setLoading(true);
    const { data: d } = await supabase
      .from('hazards')
      .select('*, locations(site_name), departments(department_name)')
      .order('created_at', { ascending: false });
    setData((d ?? []) as Hazard[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave() {
    setSaving(true);
    const risk_level = getRiskLevel(form.likelihood * form.consequence);
    await supabase.from('hazards').insert([{
      ...form,
      risk_level,
      due_date: form.due_date || null,
      likelihood: Number(form.likelihood),
      consequence: Number(form.consequence),
    }]);
    await load();
    setModalOpen(false);
    setForm({ ...EMPTY_FORM });
    setSaving(false);
  }

  const filtered = data.filter(d =>
    filter === '' ||
    d.hazard_title.toLowerCase().includes(filter.toLowerCase()) ||
    d.category.toLowerCase().includes(filter.toLowerCase()) ||
    d.area.toLowerCase().includes(filter.toLowerCase())
  );

  const stats = {
    total: data.length,
    critical: data.filter(d => d.risk_score >= 20).length,
    high: data.filter(d => d.risk_score >= 12 && d.risk_score < 20).length,
    closed: data.filter(d => d.status === 'Closed').length,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Hazards', value: stats.total, icon: ShieldAlert, color: 'text-slate-600', bg: 'bg-slate-100' },
          { label: 'Critical Risk', value: stats.critical, icon: AlertOctagon, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'High Risk', value: stats.high, icon: TrendingDown, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Closed / Controlled', value: stats.closed, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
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
          <PageHeader title="Hazard Register" count={filtered.length} onAdd={() => setModalOpen(true)} addLabel="Add Hazard">
            <input value={filter} onChange={e => setFilter(e.target.value)}
              placeholder="Search hazards..."
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 w-56" />
          </PageHeader>
        </div>
        <Table
          loading={loading}
          data={filtered}
          columns={[
            { header: 'Hazard Title', render: r => <span className="font-medium text-slate-800 text-sm">{r.hazard_title}</span> },
            { header: 'Category', accessor: 'category' },
            { header: 'Area', accessor: 'area' },
            {
              header: 'Risk Score',
              render: r => (
                <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${RISK_CELL_COLOR(r.risk_score)}`}>
                  {r.risk_score} — {getRiskLevel(r.risk_score)}
                </span>
              )
            },
            { header: 'Due Date', render: r => <span className="text-xs">{formatDate(r.due_date)}</span> },
            { header: 'Status', render: r => <StatusBadge status={r.status} /> },
          ]}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add New Hazard">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Hazard Title *</label>
            <input value={form.hazard_title} onChange={e => setForm(f => ({ ...f, hazard_title: e.target.value }))}
              placeholder="e.g. Highwall Slope Instability"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Category *</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Area</label>
              <input value={form.area} onChange={e => setForm(f => ({ ...f, area: e.target.value }))}
                placeholder="Location / area"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
            <textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="Detailed hazard description..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Likelihood (1–5)</label>
              <input type="number" min={1} max={5} value={form.likelihood}
                onChange={e => setForm(f => ({ ...f, likelihood: Number(e.target.value) }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Consequence (1–5)</label>
              <input type="number" min={1} max={5} value={form.consequence}
                onChange={e => setForm(f => ({ ...f, consequence: Number(e.target.value) }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div className={`p-3 rounded-lg text-sm font-semibold ${RISK_CELL_COLOR(form.likelihood * form.consequence)}`}>
            Risk Score: {form.likelihood * form.consequence} — {getRiskLevel(form.likelihood * form.consequence)}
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
              {saving ? 'Saving...' : 'Add Hazard'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
