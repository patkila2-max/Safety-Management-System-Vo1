import { useEffect, useState } from 'react';
import { supabase, PPEItem } from '../lib/supabase';
import Table from '../components/ui/Table';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { formatDate } from '../types';
import { HardHat, Package, AlertTriangle, CheckCircle } from 'lucide-react';

const PPE_TYPES = ['Hard Hat', 'Safety Boots', 'Safety Vest', 'Safety Glasses', 'Face Shield', 'Gloves', 'Ear Protection', 'Respirator', 'Fall Harness', 'Chemical Suit', 'Fire Suit', 'Welding Shield'];
const CONDITIONS = ['New', 'Good', 'Fair', 'Poor', 'Condemned'];

const EMPTY_FORM = {
  ppe_type: 'Hard Hat', stock_qty: 1, issue_date: '', expiry_date: '', condition: 'New',
};

const CONDITION_COLOR: Record<string, string> = {
  New: 'bg-emerald-100 text-emerald-800',
  Good: 'bg-blue-100 text-blue-800',
  Fair: 'bg-amber-100 text-amber-800',
  Poor: 'bg-orange-100 text-orange-800',
  Condemned: 'bg-red-100 text-red-800',
};

export default function PPE() {
  const [data, setData] = useState<PPEItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const { data: d } = await supabase
      .from('ppe_inventory')
      .select('*, locations(site_name)')
      .order('ppe_type');
    setData((d ?? []) as PPEItem[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave() {
    setSaving(true);
    await supabase.from('ppe_inventory').insert([{
      ...form,
      stock_qty: Number(form.stock_qty),
      issue_date: form.issue_date || null,
      expiry_date: form.expiry_date || null,
    }]);
    await load();
    setModalOpen(false);
    setForm({ ...EMPTY_FORM });
    setSaving(false);
  }

  const totalStock = data.reduce((a, d) => a + d.stock_qty, 0);
  const now = new Date();
  const expiringSoon = data.filter(d => {
    if (!d.expiry_date) return false;
    const diff = (new Date(d.expiry_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 90;
  }).length;
  const condemned = data.filter(d => d.condition === 'Condemned' || d.condition === 'Poor').length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'PPE Line Items', value: data.length, icon: HardHat, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Total Stock Units', value: totalStock, icon: Package, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Expiring (90 days)', value: expiringSoon, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Poor / Condemned', value: condemned, icon: CheckCircle, color: 'text-red-600', bg: 'bg-red-50' },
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
          <PageHeader title="PPE Inventory" count={data.length} onAdd={() => setModalOpen(true)} addLabel="Add PPE Item" />
        </div>
        <Table
          loading={loading}
          data={data}
          columns={[
            { header: 'PPE Type', render: r => <span className="font-medium text-slate-800 text-sm">{r.ppe_type}</span> },
            { header: 'Stock Qty', render: r => (
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">{r.stock_qty}</span>
                <div className="w-12 bg-slate-100 rounded-full h-1.5">
                  <div className="h-1.5 rounded-full bg-blue-500" style={{ width: `${Math.min((r.stock_qty / 300) * 100, 100)}%` }} />
                </div>
              </div>
            )},
            { header: 'Condition', render: r => (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CONDITION_COLOR[r.condition] ?? 'bg-slate-100 text-slate-700'}`}>
                {r.condition}
              </span>
            )},
            { header: 'Issue Date', render: r => <span className="text-xs">{formatDate(r.issue_date)}</span> },
            { header: 'Expiry Date', render: r => {
              if (!r.expiry_date) return <span className="text-xs text-slate-400">—</span>;
              const diff = (new Date(r.expiry_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
              const color = diff <= 0 ? 'text-red-600 font-bold' : diff <= 90 ? 'text-amber-600 font-semibold' : 'text-slate-600';
              return <span className={`text-xs ${color}`}>{formatDate(r.expiry_date)}</span>;
            }},
          ]}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add PPE Item">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">PPE Type *</label>
              <select value={form.ppe_type} onChange={e => setForm(f => ({ ...f, ppe_type: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {PPE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Quantity *</label>
              <input type="number" min={1} value={form.stock_qty} onChange={e => setForm(f => ({ ...f, stock_qty: Number(e.target.value) }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Condition</label>
            <select value={form.condition} onChange={e => setForm(f => ({ ...f, condition: e.target.value }))}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
              {CONDITIONS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Issue Date</label>
              <input type="date" value={form.issue_date} onChange={e => setForm(f => ({ ...f, issue_date: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Expiry Date</label>
              <input type="date" value={form.expiry_date} onChange={e => setForm(f => ({ ...f, expiry_date: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700">Cancel</button>
            <button onClick={handleSave} disabled={saving}
              className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
              {saving ? 'Saving...' : 'Add Item'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
