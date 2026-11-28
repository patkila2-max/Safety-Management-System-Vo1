import { useEffect, useState } from 'react';
import { supabase, Contractor } from '../lib/supabase';
import Table from '../components/ui/Table';
import StatusBadge from '../components/ui/StatusBadge';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { formatDate } from '../types';
import { Building2, CheckCircle, AlertTriangle, Clock } from 'lucide-react';

const COMPLIANCE_STATUSES = ['Compliant', 'Non-Compliant', 'Pending', 'Expired'];

const EMPTY_FORM = {
  contractor_name: '', registration_no: '', insurance_expiry: '', compliance_status: 'Pending',
};

export default function Contractors() {
  const [data, setData] = useState<Contractor[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  async function load() {
    setLoading(true);
    const { data: d } = await supabase.from('contractors').select('*').order('contractor_name');
    setData((d ?? []) as Contractor[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave() {
    setSaving(true);
    await supabase.from('contractors').insert([{
      ...form,
      insurance_expiry: form.insurance_expiry || null,
    }]);
    await load();
    setModalOpen(false);
    setForm({ ...EMPTY_FORM });
    setSaving(false);
  }

  const filtered = data.filter(d =>
    filter === '' ||
    d.contractor_name.toLowerCase().includes(filter.toLowerCase()) ||
    d.registration_no.toLowerCase().includes(filter.toLowerCase())
  );

  const compliant = data.filter(d => d.compliance_status === 'Compliant').length;
  const nonCompliant = data.filter(d => d.compliance_status === 'Non-Compliant').length;
  const now = new Date();

  const expiringSoon = data.filter(d => {
    if (!d.insurance_expiry) return false;
    const diff = (new Date(d.insurance_expiry).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff > 0 && diff <= 90;
  }).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Contractors', value: data.length, icon: Building2, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Compliant', value: compliant, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Non-Compliant', value: nonCompliant, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Insurance Expiring', value: expiringSoon, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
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
          <PageHeader title="Contractor Register" count={filtered.length} onAdd={() => setModalOpen(true)} addLabel="Add Contractor">
            <input value={filter} onChange={e => setFilter(e.target.value)}
              placeholder="Search contractors..."
              className="border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 w-56" />
          </PageHeader>
        </div>
        <Table
          loading={loading}
          data={filtered}
          columns={[
            { header: 'Company Name', render: r => <span className="font-semibold text-slate-800">{r.contractor_name}</span> },
            { header: 'Registration No.', accessor: 'registration_no' },
            { header: 'Insurance Expiry', render: r => {
              if (!r.insurance_expiry) return <span className="text-xs text-slate-400">—</span>;
              const diff = (new Date(r.insurance_expiry).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
              const color = diff <= 0 ? 'text-red-600 font-bold' : diff <= 90 ? 'text-amber-600 font-semibold' : 'text-slate-600';
              return <span className={`text-xs ${color}`}>{formatDate(r.insurance_expiry)}</span>;
            }},
            { header: 'Compliance', render: r => <StatusBadge status={r.compliance_status} /> },
          ]}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Contractor">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Company Name *</label>
            <input value={form.contractor_name} onChange={e => setForm(f => ({ ...f, contractor_name: e.target.value }))}
              placeholder="e.g. Strata Drilling Services"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Registration Number</label>
            <input value={form.registration_no} onChange={e => setForm(f => ({ ...f, registration_no: e.target.value }))}
              placeholder="Company registration number"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Insurance Expiry</label>
              <input type="date" value={form.insurance_expiry} onChange={e => setForm(f => ({ ...f, insurance_expiry: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Compliance Status</label>
              <select value={form.compliance_status} onChange={e => setForm(f => ({ ...f, compliance_status: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {COMPLIANCE_STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700">Cancel</button>
            <button onClick={handleSave} disabled={saving}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
              {saving ? 'Saving...' : 'Add Contractor'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
