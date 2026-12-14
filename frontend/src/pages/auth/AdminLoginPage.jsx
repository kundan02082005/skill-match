import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/client';

export default function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login('admin', { email, password });
      toast.success('Signed in to Skill Match Admin Console');
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Logo to="/" dark />
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3 py-1 text-xs font-bold text-blue-300 border border-blue-500/30 mt-3">
            <Shield className="h-3.5 w-3.5" />
            Administrator Access
          </div>
          <h1 className="text-2xl font-extrabold text-white">Admin Console Sign In</h1>
          <p className="text-sm text-slate-400">
            Verify companies, moderate job posts, and oversee platform trust
          </p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-700 bg-slate-800 p-6 sm:p-8 space-y-4 shadow-2xl">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@skillmatch.in"
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Authenticating...' : 'Access Admin Console'}
          </button>

          <button
            type="button"
            onClick={() => {
              setEmail('admin@skillmatch.in');
              setPassword('Password@123');
            }}
            className="w-full rounded-lg border border-slate-600 bg-slate-700/60 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            Fill Demo Admin Credentials
          </button>
        </form>
      </div>
    </div>
  );
}
