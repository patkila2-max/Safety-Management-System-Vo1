import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, ShieldCheck } from 'lucide-react';

const ROLES = ['Super Admin', 'HSE Director', 'HSE Superintendent', 'HSE Officer', 'Site Supervisor', 'Department Manager', 'Contractor Supervisor', 'Employee'];
const DEPARTMENTS = ['Mining Operations', 'Processing Plant', 'Engineering & Maintenance', 'Health, Safety & Environment', 'Logistics & Transport', 'Drill & Blast', 'Geotechnical', 'Administration'];
const LOCATIONS = ['Main Open Pit', 'Processing Plant Alpha', 'Underground Mine – Level 5'];

interface ProfileSetupProps {
  onComplete: () => void;
}

export default function ProfileSetup({ onComplete }: ProfileSetupProps) {
  const { user, profile } = useAuth();
  const [formData, setFormData] = useState({
    employee_id: profile?.employee_id || '',
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    department_id: profile?.department_id || '',
    location_id: profile?.location_id || '',
    role_id: profile?.role_id || '',
    shift: profile?.shift || 'Day',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!user) throw new Error('Not authenticated');

      // formData holds the human-readable name from the <select>; resolve to UUID.
      let role_id: string | null = null;
      if (formData.role_id) {
        const { data: r, error: rErr } = await supabase
          .from('roles')
          .select('id')
          .eq('role_name', formData.role_id)
          .maybeSingle();
        if (rErr) throw rErr;
        role_id = r?.id ?? null;
      }

      let department_id: string | null = null;
      if (formData.department_id) {
        const { data: d, error: dErr } = await supabase
          .from('departments')
          .select('id')
          .eq('department_name', formData.department_id)
          .maybeSingle();
        if (dErr) throw dErr;
        department_id = d?.id ?? null;
      }

      let location_id: string | null = null;
      if (formData.location_id) {
        const { data: l, error: lErr } = await supabase
          .from('locations')
          .select('id')
          .eq('site_name', formData.location_id)
          .maybeSingle();
        if (lErr) throw lErr;
        location_id = l?.id ?? null;
      }

      const { error: upsertErr } = await supabase
        .from('profiles')
        .upsert([{
          id: user.id,
          full_name: formData.full_name,
          email: user.email,
          employee_id: formData.employee_id,
          phone: formData.phone,
          department_id,
          location_id,
          role_id,
          shift: formData.shift,
          status: 'Active',
        }]);
      if (upsertErr) throw upsertErr;

      onComplete();
    } catch (err: any) {
      setError(err.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center shadow-lg">
              <ShieldCheck size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Complete Your Profile</h1>
          </div>
          <p className="text-slate-400">Set up your account to start using SafetyMS</p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-xl shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Info */}
            <div>
              <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-600 text-xs font-bold">1</span>
                Personal Information
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={e => setFormData(f => ({ ...f, full_name: e.target.value }))}
                    placeholder="Your full name"
                    className="w-full input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Employee ID</label>
                  <input
                    type="text"
                    value={formData.employee_id}
                    onChange={e => setFormData(f => ({ ...f, employee_id: e.target.value }))}
                    placeholder="EMP-0001"
                    className="w-full input-field"
                  />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={e => setFormData(f => ({ ...f, phone: e.target.value }))}
                    placeholder="+27 12 345 6789"
                    className="w-full input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Shift</label>
                  <select value={formData.shift} onChange={e => setFormData(f => ({ ...f, shift: e.target.value }))}
                    className="w-full input-field">
                    <option>Day</option>
                    <option>Night</option>
                    <option>Rotating</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Organization */}
            <div>
              <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-600 text-xs font-bold">2</span>
                Organization
              </h2>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Department</label>
                  <select value={formData.department_id} onChange={e => setFormData(f => ({ ...f, department_id: e.target.value }))}
                    className="w-full input-field">
                    <option value="">Select department</option>
                    {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Location</label>
                  <select value={formData.location_id} onChange={e => setFormData(f => ({ ...f, location_id: e.target.value }))}
                    className="w-full input-field">
                    <option value="">Select location</option>
                    {LOCATIONS.map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">Role</label>
                  <select value={formData.role_id} onChange={e => setFormData(f => ({ ...f, role_id: e.target.value }))}
                    className="w-full input-field">
                    <option value="">Select role</option>
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-xs">
                {error}
              </div>
            )}

            <div className="flex justify-between pt-4">
              <p className="text-xs text-slate-500">
                Email: <span className="font-mono text-slate-700">{user?.email}</span>
              </p>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 btn-primary"
              >
                {loading ? 'Saving...' : 'Continue to Dashboard'}
                <ArrowRight size={16} />
              </button>
            </div>
          </form>
        </div>

        {/* Optional Note */}
        <p className="text-center text-xs text-slate-400 mt-6">
          You can update your profile anytime from the user menu
        </p>
      </div>
    </div>
  );
}
