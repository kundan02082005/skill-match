import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Globe,
  Mail,
  Phone,
  Users,
  Send,
  Flag,
  Loader2,
  ArrowLeft,
  ShieldAlert,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../components/Logo';
import VerifiedBadge from '../components/VerifiedBadge';
import api, { getAssetUrl, getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function CompanyPublicProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Suspicious Job Posting');
  const [reportDetails, setReportDetails] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/jobs/companies/${id}`);
        setCompany(data.company);
        setJobs(data.jobs || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleContact = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post(`/jobs/companies/${id}/contact`, { subject, message });
      toast.success(data.message);
      setSubject('');
      setMessage('');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post(`/jobs/companies/${id}/report`, {
        reason: reportReason,
        details: reportDetails,
      });
      toast.success(data.message);
      setReportOpen(false);
      setReportDetails('');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <p className="text-lg font-bold text-slate-800">Company profile not found</p>
        <Link to="/jobs" className="btn-primary mt-4">
          Back to Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo to="/" />
          <Link to="/jobs" className="btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Explore Jobs
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
        {/* Company Header Card */}
        <div className="card p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {company.logo?.url ? (
                <img
                  src={getAssetUrl(company.logo.url)}
                  alt={company.companyName}
                  className="h-16 w-16 rounded-2xl border border-slate-200 object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
                  <Building2 className="h-8 w-8" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-extrabold text-slate-900">{company.companyName}</h1>
                  <VerifiedBadge isVerified={company.isVerified} size="lg" showLabel />
                </div>
                {company.tagline && <p className="mt-1 text-sm text-slate-600">{company.tagline}</p>}
              </div>
            </div>

            {user && (
              <button
                onClick={() => setReportOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 self-start"
              >
                <Flag className="h-3.5 w-3.5" />
                Report Company
              </button>
            )}
          </div>

          {!company.isVerified && (
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>
                Verification Status: <strong>{company.verificationStatus}</strong>. This company has not yet received an Admin verification badge.
              </span>
            </div>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm text-slate-700">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-blue-600 shrink-0" />
              <span>{company.location || 'Location not listed'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600 shrink-0" />
              <span>{company.companySize || 'Team size unlisted'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-blue-600 shrink-0" />
              <span className="truncate">
                {company.officialEmail || `${company.maskedEmail} (Login to reveal)`}
              </span>
            </div>
            {company.website && (
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-blue-600 shrink-0" />
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 hover:underline truncate"
                >
                  {company.website}
                </a>
              </div>
            )}
            {company.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-blue-600 shrink-0" />
                <span>{company.phone}</span>
              </div>
            )}
          </div>

          {company.description && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h2 className="text-sm font-bold text-slate-900 mb-2">About {company.companyName}</h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {company.description}
              </p>
            </div>
          )}
        </div>

        {/* Report Company Box */}
        {reportOpen && (
          <form onSubmit={handleReport} className="card border-red-200 p-6 space-y-4">
            <h3 className="text-base font-bold text-red-700">Report {company.companyName}</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="input-field"
              >
                <option>Suspicious Job Posting</option>
                <option>Fake Company / Impersonation</option>
                <option>Asking Money from Candidates</option>
                <option>Misleading Information</option>
              </select>
              <input
                type="text"
                required
                placeholder="Describe the issue briefly..."
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                className="input-field"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReportOpen(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-danger">
                Submit Report
              </button>
            </div>
          </form>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Open Positions */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Open Positions ({jobs.length})</h2>
            {jobs.length === 0 ? (
              <div className="card p-8 text-center text-sm text-slate-500">
                No active job openings at the moment.
              </div>
            ) : (
              jobs.map((job) => (
                <div key={job._id} className="card p-5 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-slate-900">{job.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      {job.location} • {job.employmentType} • {job.salaryDisplay}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(job.requiredTechnicalSkills || []).slice(0, 4).map((s) => (
                        <span key={s} className="rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <Link to="/jobs" className="btn-primary shrink-0 text-xs">
                    View & Apply
                  </Link>
                </div>
              ))
            )}
          </div>

          {/* Contact Company Form (Protected email relay via Nodemailer) */}
          <div className="lg:col-span-5">
            <div className="card p-6">
              <h2 className="text-lg font-bold text-slate-900">Contact {company.companyName}</h2>
              <p className="mt-1 text-xs text-slate-500">
                Messages are delivered securely to the company&apos;s official email without exposing addresses to spam bots.
              </p>

              {user?.role === 'seeker' ? (
                <form onSubmit={handleContact} className="mt-4 space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Subject (e.g. Inquiry regarding MERN Developer role)"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="input-field"
                  />
                  <textarea
                    rows={4}
                    required
                    placeholder="Write your message to the hiring team..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="input-field"
                  />
                  <button type="submit" disabled={sending} className="btn-primary w-full">
                    <Send className="h-4 w-4" />
                    {sending ? 'Sending Email...' : 'Send Message via Skill Match'}
                  </button>
                </form>
              ) : (
                <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-4 text-center space-y-3">
                  <p className="text-xs text-slate-600">
                    Log in with a Job Seeker account to send a direct inquiry to this employer.
                  </p>
                  <Link to="/seeker/login" className="btn-primary w-full text-xs">
                    Job Seeker Login
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
