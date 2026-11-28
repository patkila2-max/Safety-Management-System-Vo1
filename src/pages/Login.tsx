import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck } from 'lucide-react';

interface LoginPageProps {
  isSignUp: boolean;
  setIsSignUp: (v: boolean) => void;
}

export default function LoginPage({ isSignUp, setIsSignUp }: LoginPageProps) {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        if (!fullName.trim()) throw new Error('Full name is required');
        await signUp(email, password, fullName);
      } else {
        await signIn(email, password);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center shadow-lg">
              <ShieldCheck size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">SafetyMS</h1>
              <p className="text-xs text-slate-400">Enterprise Platform</p>
            </div>
          </div>
          <p className="text-slate-300 text-sm mb-1">
            {isSignUp ? 'Create your account' : 'Welcome back'}
          </p>
          <p className="text-slate-500 text-xs">
            {isSignUp ? 'Industrial Safety Management System' : 'Log in to access SafetyMS'}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-xl shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Full Name *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Email Address *</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">Password *</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-sm"
            >
              {loading ? 'Loading...' : isSignUp ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="w-full text-sm text-slate-600 hover:text-red-600 transition-colors"
            >
              {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>

        {/* Demo Info */}
        <div className="mt-6 space-y-3">
          <div className="bg-slate-800/50 backdrop-blur rounded-lg p-4 border border-slate-700">
            <p className="text-xs text-slate-300 mb-2">
              <span className="font-semibold text-white">Quick Start Demo:</span>
            </p>
            <button
              onClick={() => {
                setEmail('demo@safety.local');
                setPassword('demo123456');
              }}
              className="text-xs text-red-400 hover:text-red-300 font-medium transition-colors"
            >
              → Auto-fill demo credentials
            </button>
            <p className="text-xs text-slate-500 mt-3">
              Or create a new account to get started.
            </p>
          </div>

          <div className="bg-emerald-900/30 backdrop-blur rounded-lg p-3 border border-emerald-800/50">
            <p className="text-xs text-emerald-300 font-medium mb-1">✓ Live Data Available</p>
            <p className="text-xs text-emerald-200/70">
              All demo data is seeded into the database. Register and start exploring the system immediately.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
