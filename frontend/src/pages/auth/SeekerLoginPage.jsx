import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserCheck, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/client';

export default function SeekerLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login('seeker', { email, password });
      toast.success('Welcome back to Skill Match!');
      navigate('/seeker/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Logo to="/" />
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 border border-blue-200 mt-3">
            <UserCheck className="h-3.5 w-3.5" />
            Job Seeker Portal
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Sign in as a Job Seeker</h1>
          <p className="text-sm text-slate-600">Access AI job recommendations and track applications</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="aarav@skillmatch.in"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => {
              setEmail('aarav@skillmatch.in');
              setPassword('Password@123');
            }}
            className="btn-secondary w-full text-xs"
          >
            Fill Demo Seeker (Aarav Sharma)
          </button>

          <div className="pt-2 text-center text-xs text-slate-600 space-y-2">
            <p>
              Don&apos;t have a seeker account?{' '}
              <Link to="/seeker/register" className="font-bold text-blue-600 hover:underline">
                Register here
              </Link>
            </p>
            <p>
              Hiring talent?{' '}
              <Link to="/company/login" className="font-semibold text-slate-800 hover:text-blue-600">
                Switch to Company Login →
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
