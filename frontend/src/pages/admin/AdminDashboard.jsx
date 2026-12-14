import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import {
  Activity,
  ShieldCheck,
  Building2,
  Users,
  Briefcase,
  Flag,
  Loader2,
  FileText,
  CheckCircle2,
  XCircle,
  Ban,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/DashboardLayout';
import VerifiedBadge from '../../components/VerifiedBadge';
import api, { getErrorMessage } from '../../api/client';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Platform Overview', icon: Activity, end: true },
  { to: '/admin/dashboard/verifications', label: 'Company Verifications', icon: ShieldCheck },
  { to: '/admin/dashboard/companies', label: 'Companies', icon: Building2 },
  { to: '/admin/dashboard/users', label: 'Job Seekers', icon: Users },
  { to: '/admin/dashboard/jobs', label: 'Job Posts', icon: Briefcase },
  { to: '/admin/dashboard/reports', label: 'Reported Companies', icon: Flag },
];

function AdminOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/admin/overview');
        setData(res.data);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const { stats, activity } = data;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Job Seekers', value: stats.totalSeekers },
          { label: 'Registered Companies', value: `${stats.verifiedCompanies}/${stats.totalCompanies} Verified` },
          { label: 'Pending Verifications', value: stats.pendingVerifications, highlight: true },
          { label: 'Open Reports', value: stats.openReports },
          { label: 'Active Job Posts', value: stats.activeJobs },
          { label: 'Total Applications', value: stats.totalApplications },
        ].map((s) => (
          <div
            key={s.label}
            className={`card p-5 ${s.highlight && stats.pendingVerifications > 0 ? 'border-blue-300 bg-blue-50/40' : ''}`}
          >
            <p className="text-xs font-semibold text-slate-500">{s.label}</p>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-900 mb-3">Recent Verification Submissions</h3>
          <div className="divide-y divide-slate-100 text-sm">
            {activity.recentVerifications.map((v) => (
              <div key={v._id} className="py-2.5 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">{v.company?.companyName}</p>
                  <p className="text-xs text-slate-500">{v.documentType}</p>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                  {v.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-base font-bold text-slate-900 mb-3">Recent Platform Applications</h3>
          <div className="divide-y divide-slate-100 text-sm">
            {activity.recentApplications.map((a) => (
              <div key={a._id} className="py-2.5 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">{a.seeker?.name}</p>
                  <p className="text-xs text-slate-500">
                    {a.job?.title} at {a.company?.companyName}
                  </p>
                </div>
                <span className="text-xs font-bold text-blue-600">{a.matchScore}% match</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function VerificationsView() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [remarksMap, setRemarksMap] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/verifications');
      setRequests(data.requests || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDecision = async (id, decision) => {
    try {
      await api.patch(`/admin/verifications/${id}`, {
        decision,
        adminRemarks: remarksMap[id] || '',
      });
      toast.success(`Verification request ${decision}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const openSecureDocument = (reqId, docId) => {
    const token = localStorage.getItem('skillmatch_token');
    const base = import.meta.env.VITE_API_URL || '/api';
    window.open(`${base}/admin/verifications/${reqId}/document/${docId}?token=${token}`, '_blank');
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {requests.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">
          No verification requests submitted yet.
        </div>
      ) : (
        requests.map((r) => (
          <div key={r._id} className="card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">{r.company?.companyName}</h3>
                  <VerifiedBadge isVerified={r.company?.isVerified} showLabel />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {r.documentType} • Reg #: <strong>{r.registrationNumber}</strong> • Official Email:{' '}
                  {r.company?.officialEmail}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold self-start ${
                  r.status === 'Verified'
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : r.status === 'Rejected'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {r.status}
              </span>
            </div>

            {r.notes && (
              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg">
                <strong>Company Notes:</strong> {r.notes}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              {(r.documents || []).map((doc) => (
                <button
                  key={doc._id}
                  onClick={() => openSecureDocument(r._id, doc._id)}
                  className="btn-secondary text-xs py-1.5 px-3"
                >
                  <FileText className="h-3.5 w-3.5 text-blue-600" />
                  Inspect Private Doc: {doc.originalName}
                </button>
              ))}
            </div>

            {r.status === 'Pending' && (
              <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Admin remarks (optional for approval, recommended for rejection)"
                  value={remarksMap[r._id] || ''}
                  onChange={(e) => setRemarksMap({ ...remarksMap, [r._id]: e.target.value })}
                  className="input-field flex-1"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleDecision(r._id, 'Verified')}
                    className="btn-primary text-xs"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve &amp; Grant Badge
                  </button>
                  <button
                    onClick={() => handleDecision(r._id, 'Rejected')}
                    className="btn-danger text-xs"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

function AdminCompaniesView() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/companies');
      setCompanies(data.companies || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleSuspend = async (c) => {
    try {
      await api.patch(`/admin/companies/${c._id}/status`, { isSuspended: !c.isSuspended });
      toast.success(`Company ${c.isSuspended ? 'restored' : 'suspended'}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader2 className="h-7 w-7 animate-spin text-blue-600 mx-auto my-12" />;

  return (
    <div className="space-y-3">
      {companies.map((c) => (
        <div key={c._id} className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <p className="font-bold text-slate-900">{c.companyName}</p>
              <VerifiedBadge isVerified={c.isVerified} showLabel />
              {c.isSuspended && (
                <span className="rounded bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-700">
                  Suspended
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              {c.officialEmail} • {c.location || 'No location'} • Status: {c.verificationStatus}
            </p>
          </div>
          <button
            onClick={() => toggleSuspend(c)}
            className={c.isSuspended ? 'btn-secondary text-xs' : 'btn-danger text-xs'}
          >
            <Ban className="h-3.5 w-3.5" />
            {c.isSuspended ? 'Restore Account' : 'Suspend Company'}
          </button>
        </div>
      ))}
    </div>
  );
}

function AdminUsersView() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users');
      setUsers(data.users || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleActive = async (u) => {
    try {
      await api.patch(`/admin/users/${u._id}/status`, { isActive: !u.isActive });
      toast.success(`User ${u.isActive ? 'deactivated' : 'activated'}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader2 className="h-7 w-7 animate-spin text-blue-600 mx-auto my-12" />;

  return (
    <div className="space-y-3">
      {users.map((u) => (
        <div key={u._id} className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-bold text-slate-900">{u.name}</p>
            <p className="text-xs text-slate-500">
              {u.email} • {u.currentLocation || 'Location unlisted'} •{' '}
              {(u.technicalSkills || []).slice(0, 4).join(', ')}
            </p>
          </div>
          <button
            onClick={() => toggleActive(u)}
            className={u.isActive ? 'btn-secondary text-xs text-red-600' : 'btn-primary text-xs'}
          >
            {u.isActive ? 'Deactivate' : 'Activate'}
          </button>
        </div>
      ))}
    </div>
  );
}

function AdminJobsView() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/jobs');
      setJobs(data.jobs || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const removeSuspicious = async (jobId) => {
    const reason = window.prompt('Reason for removing this job post:', 'Suspicious or policy violation');
    if (!reason) return;
    try {
      await api.patch(`/admin/jobs/${jobId}/remove`, { reason });
      toast.success('Job post removed');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader2 className="h-7 w-7 animate-spin text-blue-600 mx-auto my-12" />;

  return (
    <div className="space-y-3">
      {jobs.map((j) => (
        <div key={j._id} className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <p className="font-bold text-slate-900">{j.title}</p>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                {j.status}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {j.company?.companyName} • {j.location} • {j.salaryDisplay}
            </p>
          </div>
          {j.status !== 'removed' && (
            <button onClick={() => removeSuspicious(j._id)} className="btn-danger text-xs">
              Remove Suspicious Post
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function AdminReportsView() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reports');
      setReports(data.reports || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateReport = async (id, status) => {
    try {
      await api.patch(`/admin/reports/${id}`, { status });
      toast.success(`Report marked as ${status}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Loader2 className="h-7 w-7 animate-spin text-blue-600 mx-auto my-12" />;

  return reports.length === 0 ? (
    <div className="card p-10 text-center text-sm text-slate-500">No reports filed.</div>
  ) : (
    <div className="space-y-3">
      {reports.map((r) => (
        <div key={r._id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-bold text-slate-900">
              {r.reportedCompany?.companyName} — <span className="text-red-600">{r.reason}</span>
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Reported by {r.reporter?.name} ({r.reporter?.email})
            </p>
            {r.details && <p className="text-xs text-slate-700 mt-1">{r.details}</p>}
          </div>
          <select
            value={r.status}
            onChange={(e) => updateReport(r._id, e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
          >
            <option>Open</option>
            <option>Reviewed</option>
            <option>Resolved</option>
            <option>Dismissed</option>
          </select>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <DashboardLayout
      title="Admin Console"
      subtitle="Company verification approvals, moderation & platform governance"
      navItems={ADMIN_NAV}
    >
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="verifications" element={<VerificationsView />} />
        <Route path="companies" element={<AdminCompaniesView />} />
        <Route path="users" element={<AdminUsersView />} />
        <Route path="jobs" element={<AdminJobsView />} />
        <Route path="reports" element={<AdminReportsView />} />
      </Routes>
    </DashboardLayout>
  );
}
