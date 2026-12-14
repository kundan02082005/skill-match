import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, ArrowRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../api/client';

export default function CompanyLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login('company', { email, password });
      toast.success('Signed in to Company Dashboard');
      navigate('/company/dashboard');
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
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white mt-3">
            <Building2 className="h-3.5 w-3.5" />
            Employer Portal
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">Company Sign In</h1>
          <p className="text-sm text-slate-600">
            Post jobs with Gemini AI, verify your business & manage applicants
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 sm:p-8 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Official Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hr@company.com"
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
            {submitting ? 'Signing in...' : 'Sign In to Company Portal'}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('hr@technova.in');
                setPassword('Password@123');
              }}
              className="btn-secondary text-[11px] px-2"
            >
              Demo: Verified Co.
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('talent@nexaweblabs.com');
                setPassword('Password@123');
              }}
              className="btn-secondary text-[11px] px-2"
            >
              Demo: Pending Co.
            </button>
          </div>

          <div className="pt-2 text-center text-xs text-slate-600 space-y-2">
            <p>
              New employer on Skill Match?{' '}
              <Link to="/company/register" className="font-bold text-blue-600 hover:underline">
                Register Company
              </Link>
            </p>
            <p>
              Looking for a job?{' '}
              <Link to="/seeker/login" className="font-semibold text-slate-800 hover:text-blue-600">
                Switch to Job Seeker Login →
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
