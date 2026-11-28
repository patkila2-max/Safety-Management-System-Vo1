import { useEffect, useState } from 'react';
import { supabase, type Training } from '../lib/supabase';
import Table from '../components/ui/Table';
import StatusBadge from '../components/ui/StatusBadge';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { formatDate } from '../types';
import { GraduationCap, CheckCircle, AlertTriangle, Calendar } from 'lucide-react';

const TRAINING_TYPES = ['Safety Induction', 'First Aid', 'Fire Fighting', 'Confined Space', 'Height Work', 'Equipment Operation', 'Hazmat', 'Emergency Response', 'Leadership', 'Compliance'];
const STATUSES = ['Scheduled', 'In Progress', 'Completed', 'Failed', 'Expired'];

const EMPTY_FORM = {
  training_title: '', training_type: 'Safety Induction', trainer: '',
  training_date: new Date().toISOString().split('T')[0],
  certification_expiry: '', score: '', status: 'Scheduled',
};

export default function Training() {
  const [data, setData] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  async function load() {
    setLoading(true);
    const { data: d } = await supabase
      .from('trainings')
      .select('*')
      .order('training_date', { ascending: false });
    setData((d ?? []) as Training[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave() {
    setSaving(true);
    await supabase.from('trainings').insert([{
      ...form,
      score: form.score ? Number(form.score) : null,
      certification_expiry: form.certification_expiry || null,
    }]);
    await load();
    setModalOpen(false);
    setForm({ ...EMPTY_FORM });
    setSaving(false);
  }

  const filtered = data.filter(d =>
    filter === '' ||
    d.training_title.toLowerCase().includes(filter.toLowerCase()) ||
    d.training_type.toLowerCase().includes(filter.toLowerCase()) ||
    d.trainer.toLowerCase().includes(filter.toLowerCase())
  );

  const completed = data.filter(d => d.status === 'Completed').length;
  const compliance = data.length > 0 ? Math.round((completed / data.length) * 100) : 0;

  const now = new Date();
  const expiringSoon = data.filter(d => {
    if (!d.certification_expiry) return false;
    const diff = (new Date(d.certification_expiry).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff > 0 && diff <= 90;
  }).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Records', value: data.length, icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Completed', value: completed, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Compliance Rate', value: `${compliance}%`, icon: Calendar, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Expiring (90 days)', value: expiringSoon, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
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

      {/* Compliance Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-bold text-slate-900">Overall Training Compliance</p>
          <p className={`text-sm font-bold ${compliance >= 80 ? 'text-emerald-600' : 'text-red-600'}`}>{compliance}%</p>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-3">
          <div className={`h-3 rounded-full transition-all ${compliance >= 80 ? 'bg-emerald-500' : 'bg-red-500'}`}
            style={{ width: `${compliance}%` }} />
        </div>
        <p className="text-xs text-slate-400 mt-1">{completed} of {data.length} training records completed</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-5 border-b border-slate-100">
          <PageHeader title="Training Register" count={filtered.length} onAdd={() => setModalOpen(true)} addLabel="Add Training">
            <input value={filter} onChange={e => setFilter(e.target.value)}
              placeholder="Search training..."
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 w-56" />
          </PageHeader>
        </div>
        <Table
          loading={loading}
          data={filtered}
          columns={[
            { header: 'Training Title', render: r => <span className="font-medium text-slate-800 text-sm">{r.training_title}</span> },
            { header: 'Type', accessor: 'training_type' },
            { header: 'Trainer', accessor: 'trainer' },
            { header: 'Date', render: r => <span className="text-xs">{formatDate(r.training_date)}</span> },
            { header: 'Expiry', render: r => {
              if (!r.certification_expiry) return <span className="text-xs text-slate-400">N/A</span>;
              const diff = (new Date(r.certification_expiry).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
              const color = diff <= 0 ? 'text-red-600 font-bold' : diff <= 90 ? 'text-amber-600 font-semibold' : 'text-slate-600';
              return <span className={`text-xs ${color}`}>{formatDate(r.certification_expiry)}</span>;
            }},
            { header: 'Score', render: r => r.score != null ? (
              <span className={`text-xs font-semibold ${r.score >= 80 ? 'text-emerald-600' : 'text-red-600'}`}>{r.score}%</span>
            ) : <span className="text-xs text-slate-400">—</span> },
            { header: 'Status', render: r => <StatusBadge status={r.status} /> },
          ]}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Training Record">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Training Title *</label>
            <input value={form.training_title} onChange={e => setForm(f => ({ ...f, training_title: e.target.value }))}
              placeholder="e.g. Advanced First Aid Recertification"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Training Type *</label>
              <select value={form.training_type} onChange={e => setForm(f => ({ ...f, training_type: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {TRAINING_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Trainer / Provider</label>
              <input value={form.trainer} onChange={e => setForm(f => ({ ...f, trainer: e.target.value }))}
                placeholder="Training provider name"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Training Date</label>
              <input type="date" value={form.training_date} onChange={e => setForm(f => ({ ...f, training_date: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Cert. Expiry</label>
              <input type="date" value={form.certification_expiry} onChange={e => setForm(f => ({ ...f, certification_expiry: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Score (%)</label>
              <input type="number" min={0} max={100} value={form.score} onChange={e => setForm(f => ({ ...f, score: e.target.value }))}
                placeholder="0–100"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
            <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700">Cancel</button>
            <button onClick={handleSave} disabled={saving}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
              {saving ? 'Saving...' : 'Add Training'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
