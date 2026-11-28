import { useEffect, useState } from 'react';
import { supabase, Permit } from '../lib/supabase';
import Table from '../components/ui/Table';
import StatusBadge from '../components/ui/StatusBadge';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { formatDateTime } from '../types';
import { ClipboardList, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

const PERMIT_TYPES = ['Hot Work', 'Cold Work', 'Confined Space', 'Electrical', 'Height Work', 'Excavation', 'Chemical', 'Radiation', 'Blasting', 'General'];
const PERMIT_STATUSES = ['Pending', 'Approved', 'Active', 'Suspended', 'Closed', 'Rejected'];
const ISOLATION_STATUSES = ['Not Required', 'Required', 'Completed', 'Verified'];

const EMPTY_FORM = {
  permit_type: 'Hot Work', work_description: '', start_time: '', end_time: '',
  gas_test_required: false, isolation_status: 'Not Required', permit_status: 'Pending', conditions: '',
};

const TYPE_ICON_COLOR: Record<string, string> = {
  'Hot Work': 'bg-red-100 text-red-700',
  'Confined Space': 'bg-orange-100 text-orange-700',
  'Electrical': 'bg-yellow-100 text-yellow-700',
  'Height Work': 'bg-blue-100 text-blue-700',
  'Blasting': 'bg-red-200 text-red-900',
  'Chemical': 'bg-purple-100 text-purple-700',
  default: 'bg-slate-100 text-slate-700',
};

export default function Permits() {
  const [data, setData] = useState<Permit[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  async function load() {
    setLoading(true);
    const { data: d } = await supabase
      .from('permits')
      .select('*, locations(site_name), departments(department_name)')
      .order('created_at', { ascending: false });
    setData((d ?? []) as Permit[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave() {
    setSaving(true);
    const count = data.length + 1;
    const permit_number = `PTW-${new Date().getFullYear()}-${String(count + 10).padStart(3, '0')}`;
    await supabase.from('permits').insert([{
      ...form,
      permit_number,
      start_time: form.start_time ? new Date(form.start_time).toISOString() : null,
      end_time: form.end_time ? new Date(form.end_time).toISOString() : null,
    }]);
    await load();
    setModalOpen(false);
    setForm({ ...EMPTY_FORM });
    setSaving(false);
  }

  const filtered = data.filter(d =>
    filter === '' ||
    d.permit_number.toLowerCase().includes(filter.toLowerCase()) ||
    d.permit_type.toLowerCase().includes(filter.toLowerCase()) ||
    d.work_description.toLowerCase().includes(filter.toLowerCase())
  );

  const stats = {
    total: data.length,
    active: data.filter(d => ['Active', 'Approved'].includes(d.permit_status)).length,
    pending: data.filter(d => d.permit_status === 'Pending').length,
    closed: data.filter(d => d.permit_status === 'Closed').length,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Permits', value: stats.total, icon: ClipboardList, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Active / Approved', value: stats.active, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Pending Approval', value: stats.pending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Closed', value: stats.closed, icon: AlertTriangle, color: 'text-slate-500', bg: 'bg-slate-100' },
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
          <PageHeader title="Permit to Work Register" count={filtered.length} onAdd={() => setModalOpen(true)} addLabel="New Permit">
            <input value={filter} onChange={e => setFilter(e.target.value)}
              placeholder="Search permits..."
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 w-56" />
          </PageHeader>
        </div>
        <Table
          loading={loading}
          data={filtered}
          columns={[
            { header: 'Permit #', render: r => <span className="font-mono text-xs font-semibold text-slate-700">{r.permit_number}</span> },
            {
              header: 'Type',
              render: r => (
                <span className={`inline-flex items-center text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_ICON_COLOR[r.permit_type] ?? TYPE_ICON_COLOR.default}`}>
                  {r.permit_type}
                </span>
              )
            },
            { header: 'Work Description', render: r => <span className="text-xs text-slate-600 line-clamp-1 max-w-xs">{r.work_description}</span> },
            { header: 'Start', render: r => <span className="text-xs">{formatDateTime(r.start_time)}</span> },
            { header: 'End', render: r => <span className="text-xs">{formatDateTime(r.end_time)}</span> },
            {
              header: 'Gas Test',
              render: r => (
                <span className={`text-xs font-medium ${r.gas_test_required ? 'text-amber-600' : 'text-slate-400'}`}>
                  {r.gas_test_required ? 'Required' : 'N/A'}
                </span>
              )
            },
            { header: 'Isolation', render: r => <StatusBadge status={r.isolation_status} /> },
            { header: 'Status', render: r => <StatusBadge status={r.permit_status} /> },
          ]}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create New Permit to Work">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Permit Type *</label>
              <select value={form.permit_type} onChange={e => setForm(f => ({ ...f, permit_type: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {PERMIT_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Permit Status</label>
              <select value={form.permit_status} onChange={e => setForm(f => ({ ...f, permit_status: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {PERMIT_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Work Description *</label>
            <textarea rows={3} value={form.work_description} onChange={e => setForm(f => ({ ...f, work_description: e.target.value }))}
              placeholder="Describe the work to be performed..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Start Date & Time</label>
              <input type="datetime-local" value={form.start_time} onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">End Date & Time</label>
              <input type="datetime-local" value={form.end_time} onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Isolation Status</label>
              <select value={form.isolation_status} onChange={e => setForm(f => ({ ...f, isolation_status: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {ISOLATION_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.gas_test_required}
                  onChange={e => setForm(f => ({ ...f, gas_test_required: e.target.checked }))}
                  className="w-4 h-4 accent-red-600" />
                <span className="text-sm text-slate-700 font-medium">Gas Test Required</span>
              </label>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Permit Conditions / Precautions</label>
            <textarea rows={3} value={form.conditions} onChange={e => setForm(f => ({ ...f, conditions: e.target.value }))}
              placeholder="List all precautions and conditions..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700">Cancel</button>
            <button onClick={handleSave} disabled={saving}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
              {saving ? 'Saving...' : 'Create Permit'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
