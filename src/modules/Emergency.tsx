import { useEffect, useState } from 'react';
import { supabase, EmergencyRecord } from '../lib/supabase';
import Table from '../components/ui/Table';
import StatusBadge from '../components/ui/StatusBadge';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { formatDateTime } from '../types';
import { Siren, Clock, Users, AlertTriangle } from 'lucide-react';

const EMERGENCY_TYPES = ['Fire', 'Explosion', 'Chemical Spill', 'Medical', 'Structural Collapse', 'Flooding', 'Gas Leak', 'Power Failure', 'Security', 'Evacuation'];
const STATUSES = ['Active', 'Contained', 'Resolved', 'Under Review'];

const EMPTY_FORM = {
  emergency_type: 'Fire', event_date: new Date().toISOString().slice(0, 16),
  description: '', response_team: '', response_time_minutes: 0,
  casualties: 0, property_damage: '', lessons_learned: '', status: 'Resolved',
};

const TYPE_COLOR: Record<string, string> = {
  Fire: 'bg-red-100 text-red-800',
  Explosion: 'bg-red-200 text-red-900',
  'Chemical Spill': 'bg-orange-100 text-orange-800',
  Medical: 'bg-blue-100 text-blue-800',
  'Gas Leak': 'bg-amber-100 text-amber-800',
  Evacuation: 'bg-slate-100 text-slate-700',
  default: 'bg-slate-100 text-slate-700',
};

export default function Emergency() {
  const [data, setData] = useState<EmergencyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState<EmergencyRecord | null>(null);

  async function load() {
    setLoading(true);
    const { data: d } = await supabase
      .from('emergency_records')
      .select('*, locations(site_name)')
      .order('event_date', { ascending: false });
    setData((d ?? []) as EmergencyRecord[]);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSave() {
    setSaving(true);
    const count = data.length + 1;
    const emergency_number = `EMR-${new Date().getFullYear()}-${String(count + 10).padStart(3, '0')}`;
    await supabase.from('emergency_records').insert([{
      ...form,
      emergency_number,
      event_date: new Date(form.event_date).toISOString(),
      response_time_minutes: Number(form.response_time_minutes),
      casualties: Number(form.casualties),
    }]);
    await load();
    setModalOpen(false);
    setForm({ ...EMPTY_FORM });
    setSaving(false);
  }

  const avgResponseTime = data.filter(d => d.response_time_minutes > 0)
    .reduce((a, d) => a + d.response_time_minutes, 0) / (data.filter(d => d.response_time_minutes > 0).length || 1);

  const totalCasualties = data.reduce((a, d) => a + d.casualties, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Events', value: data.length, icon: Siren, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Avg Response (min)', value: Math.round(avgResponseTime), icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Total Casualties', value: totalCasualties, icon: Users, color: 'text-red-600', bg: 'bg-red-50' },
          { label: 'Active Events', value: data.filter(d => d.status === 'Active').length, icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50' },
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
          <PageHeader title="Emergency Response Records" count={data.length} onAdd={() => setModalOpen(true)} addLabel="Log Emergency" />
        </div>
        <Table
          loading={loading}
          data={data}
          columns={[
            { header: 'Emergency #', render: r => <span className="font-mono text-xs font-semibold text-slate-700">{r.emergency_number}</span> },
            {
              header: 'Type',
              render: r => (
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_COLOR[r.emergency_type] ?? TYPE_COLOR.default}`}>
                  {r.emergency_type}
                </span>
              )
            },
            { header: 'Date / Time', render: r => <span className="text-xs">{formatDateTime(r.event_date)}</span> },
            { header: 'Response Team', accessor: 'response_team' },
            { header: 'Response Time', render: r => (
              <span className={`text-xs font-semibold ${r.response_time_minutes <= 10 ? 'text-emerald-600' : r.response_time_minutes <= 20 ? 'text-amber-600' : 'text-red-600'}`}>
                {r.response_time_minutes > 0 ? `${r.response_time_minutes} min` : '—'}
              </span>
            )},
            { header: 'Casualties', render: r => r.casualties > 0 ? (
              <span className="text-xs font-bold text-red-600">{r.casualties}</span>
            ) : <span className="text-xs text-slate-400">0</span> },
            { header: 'Status', render: r => <StatusBadge status={r.status} /> },
            {
              header: 'Details',
              render: r => (
                <button onClick={() => { setSelected(r); setDetailOpen(true); }}
                  className="text-xs text-red-600 hover:text-red-800 font-medium hover:underline">
                  View
                </button>
              )
            },
          ]}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Emergency Event">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Emergency Type *</label>
              <select value={form.emergency_type} onChange={e => setForm(f => ({ ...f, emergency_type: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500">
                {EMERGENCY_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Event Date & Time *</label>
              <input type="datetime-local" value={form.event_date} onChange={e => setForm(f => ({ ...f, event_date: e.target.value }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Description *</label>
            <textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              placeholder="What happened?"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Response Team</label>
              <input value={form.response_team} onChange={e => setForm(f => ({ ...f, response_team: e.target.value }))}
                placeholder="Team name"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Response Time (min)</label>
              <input type="number" min={0} value={form.response_time_minutes} onChange={e => setForm(f => ({ ...f, response_time_minutes: Number(e.target.value) }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Casualties</label>
              <input type="number" min={0} value={form.casualties} onChange={e => setForm(f => ({ ...f, casualties: Number(e.target.value) }))}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Property Damage</label>
            <input value={form.property_damage} onChange={e => setForm(f => ({ ...f, property_damage: e.target.value }))}
              placeholder="Describe property damage and estimated cost"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Lessons Learned</label>
            <textarea rows={2} value={form.lessons_learned} onChange={e => setForm(f => ({ ...f, lessons_learned: e.target.value }))}
              placeholder="Key lessons from this event..."
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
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
              {saving ? 'Saving...' : 'Log Emergency'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={detailOpen && !!selected} onClose={() => setDetailOpen(false)} title={`Emergency Details — ${selected?.emergency_number}`}>
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_COLOR[selected.emergency_type] ?? TYPE_COLOR.default}`}>{selected.emergency_type}</span>
              <StatusBadge status={selected.status} />
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-xs text-slate-500 font-semibold mb-1">Date & Time</p><p>{formatDateTime(selected.event_date)}</p></div>
              <div><p className="text-xs text-slate-500 font-semibold mb-1">Response Time</p><p>{selected.response_time_minutes} minutes</p></div>
              <div><p className="text-xs text-slate-500 font-semibold mb-1">Casualties</p><p className={selected.casualties > 0 ? 'text-red-600 font-bold' : ''}>{selected.casualties}</p></div>
              <div><p className="text-xs text-slate-500 font-semibold mb-1">Response Team</p><p>{selected.response_team}</p></div>
            </div>
            {[
              { label: 'Description', value: selected.description },
              { label: 'Property Damage', value: selected.property_damage },
              { label: 'Lessons Learned', value: selected.lessons_learned },
            ].map(f => f.value ? (
              <div key={f.label} className="bg-slate-50 rounded-lg p-3">
                <p className="text-xs font-semibold text-slate-500 mb-1">{f.label}</p>
                <p className="text-sm text-slate-800">{f.value}</p>
              </div>
            ) : null)}
          </div>
        )}
      </Modal>
    </div>
  );
}
