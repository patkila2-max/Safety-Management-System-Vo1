import { useEffect, useState } from 'react';
import { supabase, ComplianceItem } from '../lib/supabase';
import Table from '../components/ui/Table';
import StatusBadge from '../components/ui/StatusBadge';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { formatDate } from '../types';
import { Scale, CheckCircle, AlertTriangle, Clock } from 'lucide-react';

const CATEGORIES = ['OHS', 'Environmental', 'Fire', 'Electrical', 'Pressure Vessels', 'Chemical', 'Mining', 'Transport', 'Building', 'Labor'];
const STATUSES = ['Compliant', 'Non-Compliant', 'Pending', 'Under Review', 'Exempt'];

const EMPTY_FORM = {
  legal_requirement: '', category: 'OHS', authority: '', applicable_to: '',
  due_date: '', last_reviewed: '', compliance_status: 'Pending', notes: '',
};

export default function Compliance() {
  const [data, setData] = useState<ComplianceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  async function load() {
    setLoading(true);
    const { data: d } = await supabase.from('compliance_register').select('*').order('due_date');
    setData((d ?? []) as ComplianceItem[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave() {
    setSaving(true);
    await supabase.from('compliance_register').insert([{
      ...form,
      due_date: form.due_date || null,
      last_reviewed: form.last_reviewed || null,
    }]);
    await load();
    setModalOpen(false);
    setForm({ ...EMPTY_FORM });
    setSaving(false);
  }

  const filtered = data.filter(d =>
    filter === '' ||
    d.legal_requirement.toLowerCase().includes(filter.toLowerCase()) ||
    d.category.toLowerCase().includes(filter.toLowerCase()) ||
    d.authority.toLowerCase().includes(filter.toLowerCase())
  );

  const compliant = data.filter(d => d.compliance_status === 'Compliant').length;
  const nonCompliant = data.filter(d => d.compliance_status === 'Non-Compliant').length;
  const pending = data.filter(d => ['Pending', 'Under Review'].includes(d.compliance_status)).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Requirements', value: data.length, icon: Scale, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Compliant', value: compliant, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Non-Compliant', value: nonCompliant, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Pending / Review', value: pending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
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

      {/* Compliance Gauge */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-bold text-slate-900">Legal Compliance Rate</p>
          <p className={`text-sm font-bold ${(compliant / (data.length || 1)) * 100 >= 80 ? 'text-emerald-600' : 'text-red-600'}`}>
            {data.length > 0 ? Math.round((compliant / data.length) * 100) : 0}%
          </p>
        </div>
        <div className="flex gap-2">
          {data.length > 0 && (
            <>
              <div className="bg-emerald-500 h-4 rounded-l" style={{ width: `${(compliant / data.length) * 100}%` }} title={`Compliant: ${compliant}`} />
              <div className="bg-amber-400 h-4" style={{ width: `${(pending / data.length) * 100}%` }} title={`Pending: ${pending}`} />
              <div className="bg-red-500 h-4 rounded-r" style={{ width: `${(nonCompliant / data.length) * 100}%` }} title={`Non-Compliant: ${nonCompliant}`} />
            </>
          )}
        </div>
        <div className="flex gap-4 mt-2">
          {[
            { label: 'Compliant', color: 'bg-emerald-500', count: compliant },
            { label: 'Pending', color: 'bg-amber-400', count: pending },
            { label: 'Non-Compliant', color: 'bg-red-500', count: nonCompliant },
          ].map(l => (
            <div key={l.label} className="flex items-center gap-1.5 text-xs text-slate-600">
              <div className={`w-3 h-3 rounded ${l.color}`} />
              {l.label} ({l.count})
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-5 border-b border-slate-100">
          <PageHeader title="Legal Compliance Register" count={filtered.length} onAdd={() => setModalOpen(true)} addLabel="Add Requirement">
            <input value={filter} onChange={e => setFilter(e.target.value)}
              placeholder="Search requirements..."
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 w-56" />
          </PageHeader>
        </div>
        <Table
          loading={loading}
          data={filtered}
          columns={[
            { header: 'Legal Requirement', render: r => <span className="font-medium text-slate-800 text-sm max-w-xs line-clamp-2">{r.legal_requirement}</span> },
            { header: 'Category', accessor: 'category' },
            { header: 'Authority', accessor: 'authority' },
            { header: 'Applicable To', accessor: 'applicable_to' },
            { header: 'Due Date', render: r => <span className="text-xs">{formatDate(r.due_date)}</span> },
            { header: 'Last Reviewed', render: r => <span className="text-xs">{formatDate(r.last_reviewed)}</span> },
            { header: 'Status', render: r => <StatusBadge status={r.compliance_status} /> },
          ]}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Legal Requirement">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Legal Requirement *</label>
            <textarea rows={2} value={form.legal_requirement} onChange={e => setForm(f => ({ ...f, legal_requirement: e.target.value }))}
              placeholder="e.g. Mine Health and Safety Act 29 of 1996 — Annual Review"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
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
              <label className="block text-xs font-semibold text-slate-600 mb-1">Regulatory Authority</label>
              <input value={form.authority} onChange={e => setForm(f => ({ ...f, authority: e.target.value }))}
                placeholder="e.g. DMRE, DoL, DFFE"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Applicable To</label>
            <input value={form.applicable_to} onChange={e => setForm(f => ({ ...f, applicable_to: e.target.value }))}
              placeholder="Which operations / departments"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Due Date</label>
              <input type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Last Reviewed</label>
              <input type="date" value={form.last_reviewed} onChange={e => setForm(f => ({ ...f, last_reviewed: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Compliance Status</label>
            <select value={form.compliance_status} onChange={e => setForm(f => ({ ...f, compliance_status: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Notes</label>
            <textarea rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="Additional notes..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700">Cancel</button>
            <button onClick={handleSave} disabled={saving}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
              {saving ? 'Saving...' : 'Add Requirement'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
