import { useEffect, useState } from 'react';
import { Route, Routes, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Bot,
  Briefcase,
  Users,
  ShieldCheck,
  Building2,
  Loader2,
  Eye,
  Send,
  RefreshCw,
  Edit3,
  CheckCircle2,
  Clock,
  XCircle,
  Upload,
  Trash2,
  Mail,
  ExternalLink,
  Calendar,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/DashboardLayout';
import VerifiedBadge from '../../components/VerifiedBadge';
import api, { getAssetUrl, getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const COMPANY_NAV = [
  { to: '/company/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/company/dashboard/ai-generator', label: 'AI Ad Generator', icon: Bot },
  { to: '/company/dashboard/post-job', label: 'Post a Job', icon: PlusCircle },
  { to: '/company/dashboard/jobs', label: 'Manage Jobs', icon: Briefcase },
  { to: '/company/dashboard/applicants', label: 'Applicants', icon: Users },
  { to: '/company/dashboard/verification', label: 'Verification', icon: ShieldCheck },
  { to: '/company/dashboard/profile', label: 'Company Profile', icon: Building2 },
];

function CompanyOverview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/company/dashboard');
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

  const { company, stats, recentApplications } = data;

  return (
    <div className="space-y-6">
      {/* Verification Status Banner */}
      {!company.isVerified && (
        <div
          className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            company.verificationStatus === 'pending'
              ? 'border-blue-200 bg-blue-50 text-blue-900'
              : company.verificationStatus === 'rejected'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          <div className="text-sm">
            <p className="font-bold">
              {company.verificationStatus === 'pending'
                ? 'Verification Pending Admin Review'
                : company.verificationStatus === 'rejected'
                ? 'Company Verification Rejected'
                : 'Get Your Company Verified'}
            </p>
            <p className="text-xs mt-0.5 opacity-90">
              {company.verificationStatus === 'pending'
                ? 'Your business documents are queued for administrator approval.'
                : company.verificationStatus === 'rejected'
                ? `Reason: ${company.rejectionReason || 'Please resubmit valid business documents.'}`
                : 'Upload Certificate of Incorporation or GST Certificate to receive the blue Verified badge.'}
            </p>
          </div>
          <Link to="/company/dashboard/verification" className="btn-primary text-xs shrink-0">
            {company.verificationStatus === 'pending' ? 'View Status' : 'Verify Company'}
          </Link>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Active Job Posts', value: stats.activeJobs },
          { label: 'Total Job Posts', value: stats.totalJobs },
          { label: 'Total Applicants', value: stats.totalApplications },
          { label: 'Shortlisted / Interviews', value: stats.shortlistedCount },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-xs font-semibold text-slate-500">{s.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          to="/company/dashboard/ai-generator"
          className="card p-6 hover:border-blue-300 transition flex items-center justify-between gap-4 bg-gradient-to-br from-blue-600 to-blue-700 text-white border-none"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-100">
              <Bot className="h-4 w-4" /> Google Gemini Powered
            </div>
            <h3 className="mt-1 text-lg font-bold">AI Advertisement Generator</h3>
            <p className="mt-1 text-xs text-blue-100">
              Generate, edit, preview, and publish structured job ads in seconds.
            </p>
          </div>
          <Sparkles className="h-10 w-10 text-blue-200 shrink-0" />
        </Link>

        <Link
          to="/company/dashboard/applicants"
          className="card p-6 hover:border-blue-300 transition flex items-center justify-between gap-4"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Candidate Pipeline
            </p>
            <h3 className="mt-1 text-lg font-bold text-slate-900">Review Skill-Matched Applicants</h3>
            <p className="mt-1 text-xs text-slate-500">
              Inspect resumes, compatibility scores, schedule interviews, and email candidates.
            </p>
          </div>
          <Users className="h-10 w-10 text-blue-600 shrink-0" />
        </Link>
      </div>

      {/* Recent Applications */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900">Recent Applications</h3>
          <Link to="/company/dashboard/applicants" className="text-xs font-bold text-blue-600 hover:underline">
            View All →
          </Link>
        </div>
        {recentApplications.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No applications received yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentApplications.map((app) => (
              <div key={app._id} className="py-3 flex items-center justify-between gap-3 text-sm">
                <div>
                  <p className="font-bold text-slate-900">{app.seeker?.name}</p>
                  <p className="text-xs text-slate-500">
                    Applied for <strong>{app.job?.title}</strong> • {app.matchScore}% Match
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                  {app.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function JobPreviewModal({ ad, companyName, isVerified, onClose, onConfirmPublish, publishing }) {
  if (!ad) return null;
  const toList = (v) =>
    Array.isArray(v)
      ? v
      : String(v || '')
          .split(/[\n,;]+/)
          .map((s) => s.trim())
          .filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 space-y-5">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
              Job Advertisement Preview
            </span>
            <h2 className="mt-1 text-xl font-extrabold text-slate-900">{ad.title}</h2>
            <div className="mt-1 flex items-center gap-2 text-sm text-slate-600">
              <span>{companyName}</span>
              <VerifiedBadge isVerified={isVerified} showLabel />
              <span>• {ad.location}</span>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 font-bold">
            ✕
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
          <div><strong>Experience:</strong> {ad.experienceLabel || `${ad.experienceMin}-${ad.experienceMax} yrs`}</div>
          <div><strong>Salary:</strong> {ad.salaryDisplay || 'Competitive'}</div>
          <div><strong>Type:</strong> {ad.employmentType}</div>
          <div><strong>Vacancies:</strong> {ad.vacancies || 1}</div>
          <div><strong>Qualifications:</strong> {toList(ad.requiredQualifications).join(', ') || 'Any'}</div>
        </div>

        {ad.companyIntro && (
          <div>
            <h4 className="text-xs font-bold uppercase text-slate-500 mb-1">Company Introduction</h4>
            <p className="text-sm text-slate-700">{ad.companyIntro}</p>
          </div>
        )}

        <div>
          <h4 className="text-xs font-bold uppercase text-slate-500 mb-1">Job Description</h4>
          <p className="text-sm text-slate-700 whitespace-pre-line">{ad.description}</p>
        </div>

        {toList(ad.responsibilities).length > 0 && (
          <div>
            <h4 className="text-xs font-bold uppercase text-slate-500 mb-1">Responsibilities</h4>
            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
              {toList(ad.responsibilities).map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {toList(ad.requiredTechnicalSkills).map((s) => (
            <span key={s} className="rounded bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
              {s}
            </span>
          ))}
          {toList(ad.requiredSoftSkills).map((s) => (
            <span key={s} className="rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              {s}
            </span>
          ))}
        </div>

        {ad.applicationInstructions && (
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700 border border-slate-200">
            <strong>Application Instructions:</strong> {ad.applicationInstructions}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
          <button onClick={onClose} className="btn-secondary">
            Back to Edit
          </button>
          <button onClick={onConfirmPublish} disabled={publishing} className="btn-primary">
            <Send className="h-4 w-4" />
            {publishing ? 'Publishing...' : 'Confirm & Publish Job'}
          </button>
        </div>
      </div>
    </div>
  );
}

function AIGeneratorView() {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [draft, setDraft] = useState(null);
  const [aiMeta, setAiMeta] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const examplePrompt =
    'Generate a professional job advertisement for a MERN Stack Developer in Pune. The candidate should have one year of experience, knowledge of React, Node.js, Express.js and MongoDB. Salary is 25,000 per month.';

  const generateAd = async () => {
    if (prompt.trim().length < 15) {
      toast.error('Please enter a detailed recruitment requirement prompt.');
      return;
    }
    setGenerating(true);
    try {
      const { data } = await api.post('/ai/generate-ad', { prompt });
      const ad = data.advertisement;
      setDraft({
        ...ad,
        responsibilitiesText: (ad.responsibilities || []).join('\n'),
        qualificationsText: (ad.requiredQualifications || []).join(', '),
        techSkillsText: (ad.requiredTechnicalSkills || []).join(', '),
        softSkillsText: (ad.requiredSoftSkills || []).join(', '),
        vacancies: 1,
        applicationDeadline: '',
      });
      setAiMeta({ source: data.aiSource, notice: data.notice });
      setIsEditing(false);
      toast.success('Job advertisement generated! Review or edit before publishing.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  const buildPublishPayload = () => ({
    title: draft.title,
    companyIntro: draft.companyIntro,
    description: draft.description,
    responsibilities: draft.responsibilitiesText,
    requiredQualifications: draft.qualificationsText,
    requiredTechnicalSkills: draft.techSkillsText,
    requiredSoftSkills: draft.softSkillsText,
    experienceMin: draft.experienceMin,
    experienceMax: draft.experienceMax,
    experienceLabel: draft.experienceLabel,
    salaryMin: draft.salaryMin,
    salaryMax: draft.salaryMax,
    salaryPeriod: draft.salaryPeriod,
    salaryDisplay: draft.salaryDisplay,
    location: draft.location,
    employmentType: draft.employmentType,
    applicationInstructions: draft.applicationInstructions,
    vacancies: draft.vacancies || 1,
    applicationDeadline: draft.applicationDeadline || undefined,
    aiGenerated: true,
  });

  const handlePublish = async () => {
    setPublishing(true);
    try {
      await api.post('/company/jobs', buildPublishPayload());
      toast.success('AI-generated job advertisement published!');
      setShowPreview(false);
      setDraft(null);
      setPrompt('');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Bot className="h-5 w-5 text-blue-600" />
              AI Advertisement Generator (Google Gemini)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Describe your hiring needs. Generated ads remain editable drafts until you explicitly publish.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPrompt(examplePrompt)}
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            Use Example Prompt
          </button>
        </div>

        <textarea
          rows={4}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={examplePrompt}
          className="input-field"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button onClick={generateAd} disabled={generating} className="btn-primary">
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {generating ? 'Generating with Gemini...' : 'Generate Advertisement'}
          </button>

          {draft && (
            <button onClick={generateAd} disabled={generating} className="btn-secondary">
              <RefreshCw className="h-4 w-4" />
              Regenerate
            </button>
          )}
        </div>

        {aiMeta?.notice && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            {aiMeta.notice}
          </div>
        )}
      </div>

      {/* Editable / Preview Draft Section */}
      {draft && (
        <div className="card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 border border-blue-200">
                Unpublished Draft — Confirm Before Publishing
              </span>
              <h3 className="mt-1.5 text-lg font-bold text-slate-900">{draft.title}</h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditing((v) => !v)}
                className="btn-secondary text-xs"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {isEditing ? 'Done Editing' : 'Edit Advertisement'}
              </button>
              <button
                type="button"
                onClick={() => setShowPreview(true)}
                className="btn-secondary text-xs"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={handlePublish}
                disabled={publishing}
                className="btn-primary text-xs"
              >
                <Send className="h-3.5 w-3.5" />
                {publishing ? 'Publishing...' : 'Publish Job'}
              </button>
            </div>
          </div>

          {isEditing ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Job Title</label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={draft.location}
                  onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Salary Display</label>
                <input
                  type="text"
                  value={draft.salaryDisplay}
                  onChange={(e) => setDraft({ ...draft, salaryDisplay: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Experience</label>
                <input
                  type="text"
                  value={draft.experienceLabel}
                  onChange={(e) => setDraft({ ...draft, experienceLabel: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Employment Type</label>
                <select
                  value={draft.employmentType}
                  onChange={(e) => setDraft({ ...draft, employmentType: e.target.value })}
                  className="input-field"
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Internship</option>
                  <option>Contract</option>
                  <option>Remote</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Vacancies</label>
                <input
                  type="number"
                  min="1"
                  value={draft.vacancies}
                  onChange={(e) => setDraft({ ...draft, vacancies: Number(e.target.value) })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Company Introduction</label>
                <textarea
                  rows={2}
                  value={draft.companyIntro}
                  onChange={(e) => setDraft({ ...draft, companyIntro: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Job Description</label>
                <textarea
                  rows={4}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Responsibilities (one per line)
                </label>
                <textarea
                  rows={4}
                  value={draft.responsibilitiesText}
                  onChange={(e) => setDraft({ ...draft, responsibilitiesText: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Required Qualifications (comma separated)
                </label>
                <input
                  type="text"
                  value={draft.qualificationsText}
                  onChange={(e) => setDraft({ ...draft, qualificationsText: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Technical Skills (comma separated)
                </label>
                <input
                  type="text"
                  value={draft.techSkillsText}
                  onChange={(e) => setDraft({ ...draft, techSkillsText: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Soft Skills (comma separated)
                </label>
                <input
                  type="text"
                  value={draft.softSkillsText}
                  onChange={(e) => setDraft({ ...draft, softSkillsText: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Application Instructions
                </label>
                <input
                  type="text"
                  value={draft.applicationInstructions}
                  onChange={(e) => setDraft({ ...draft, applicationInstructions: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-sm text-slate-700">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs">
                <div><strong>Location:</strong> {draft.location}</div>
                <div><strong>Experience:</strong> {draft.experienceLabel}</div>
                <div><strong>Salary:</strong> {draft.salaryDisplay}</div>
                <div><strong>Type:</strong> {draft.employmentType}</div>
              </div>
              <div>
                <p className="font-bold text-slate-900">Company Introduction</p>
                <p className="mt-1">{draft.companyIntro}</p>
              </div>
              <div>
                <p className="font-bold text-slate-900">Job Description</p>
                <p className="mt-1">{draft.description}</p>
              </div>
              <div>
                <p className="font-bold text-slate-900">Responsibilities</p>
                <ul className="mt-1 list-disc pl-5 space-y-1">
                  {draft.responsibilitiesText
                    .split('\n')
                    .filter(Boolean)
                    .map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                </ul>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <p className="font-bold text-slate-900">Required Qualifications</p>
                  <p className="mt-1 text-xs">{draft.qualificationsText}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-900">Required Skills</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {draft.techSkillsText
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean)
                      .map((s) => (
                        <span key={s} className="rounded bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                          {s}
                        </span>
                      ))}
                  </div>
                </div>
              </div>
              <div>
                <p className="font-bold text-slate-900">Application Instructions</p>
                <p className="mt-1 text-xs text-slate-600">{draft.applicationInstructions}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {showPreview && draft && (
        <JobPreviewModal
          ad={{
            ...draft,
            responsibilities: draft.responsibilitiesText,
            requiredQualifications: draft.qualificationsText,
            requiredTechnicalSkills: draft.techSkillsText,
            requiredSoftSkills: draft.softSkillsText,
          }}
          companyName={user?.company?.companyName || user?.name}
          isVerified={user?.company?.isVerified}
          onClose={() => setShowPreview(false)}
          onConfirmPublish={handlePublish}
          publishing={publishing}
        />
      )}
    </div>
  );
}

function PostJobView() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    requiredQualifications: '',
    requiredTechnicalSkills: '',
    requiredSoftSkills: '',
    experienceMin: 0,
    experienceMax: 2,
    experienceLabel: '0-2 years',
    salaryMin: '',
    salaryMax: '',
    salaryPeriod: 'monthly',
    location: user?.company?.location || '',
    employmentType: 'Full-time',
    applicationDeadline: '',
    vacancies: 1,
    applicationInstructions: '',
  });
  const [previewOpen, setPreviewOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const handlePublish = async () => {
    setPublishing(true);
    try {
      await api.post('/company/jobs', {
        ...form,
        experienceLabel: `${form.experienceMin}-${form.experienceMax} years`,
      });
      toast.success('Job published successfully!');
      setPreviewOpen(false);
      setForm({
        title: '',
        description: '',
        requiredQualifications: '',
        requiredTechnicalSkills: '',
        requiredSoftSkills: '',
        experienceMin: 0,
        experienceMax: 2,
        experienceLabel: '0-2 years',
        salaryMin: '',
        salaryMax: '',
        salaryPeriod: 'monthly',
        location: user?.company?.location || '',
        employmentType: 'Full-time',
        applicationDeadline: '',
        vacancies: 1,
        applicationInstructions: '',
      });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="card p-6 space-y-5">
      <div>
        <h2 className="text-lg font-extrabold text-slate-900">Post a New Job Advertisement</h2>
        <p className="text-xs text-slate-500">
          Fill in all job requirements, preview your advertisement, and publish to Skill Match.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Job Title *</label>
          <input
            type="text"
            required
            placeholder="e.g. Full Stack MERN Developer"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Job Location *</label>
          <input
            type="text"
            required
            placeholder="e.g. Pune, India"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="input-field"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-slate-700 mb-1">Job Description *</label>
          <textarea
            rows={4}
            required
            placeholder="Describe role expectations, tech stack, and responsibilities..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Required Qualifications (comma separated)
          </label>
          <input
            type="text"
            placeholder="e.g. B.Tech, BCA, MCA"
            value={form.requiredQualifications}
            onChange={(e) => setForm({ ...form, requiredQualifications: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Required Technical Skills (comma separated)
          </label>
          <input
            type="text"
            placeholder="e.g. React.js, Node.js, Express.js, MongoDB"
            value={form.requiredTechnicalSkills}
            onChange={(e) => setForm({ ...form, requiredTechnicalSkills: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Required Soft Skills (comma separated)
          </label>
          <input
            type="text"
            placeholder="e.g. Communication, Problem Solving"
            value={form.requiredSoftSkills}
            onChange={(e) => setForm({ ...form, requiredSoftSkills: e.target.value })}
            className="input-field"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Min Exp (yrs)</label>
            <input
              type="number"
              min="0"
              value={form.experienceMin}
              onChange={(e) => setForm({ ...form, experienceMin: Number(e.target.value) })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Max Exp (yrs)</label>
            <input
              type="number"
              min="0"
              value={form.experienceMax}
              onChange={(e) => setForm({ ...form, experienceMax: Number(e.target.value) })}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Min Salary (₹)</label>
            <input
              type="number"
              min="0"
              value={form.salaryMin}
              onChange={(e) => setForm({ ...form, salaryMin: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Max Salary (₹)</label>
            <input
              type="number"
              min="0"
              value={form.salaryMax}
              onChange={(e) => setForm({ ...form, salaryMax: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Period</label>
            <select
              value={form.salaryPeriod}
              onChange={(e) => setForm({ ...form, salaryPeriod: e.target.value })}
              className="input-field"
            >
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Employment Type</label>
          <select
            value={form.employmentType}
            onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
            className="input-field"
          >
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Internship</option>
            <option>Contract</option>
            <option>Remote</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Application Deadline</label>
          <input
            type="date"
            value={form.applicationDeadline}
            onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Number of Vacancies</label>
          <input
            type="number"
            min="1"
            value={form.vacancies}
            onChange={(e) => setForm({ ...form, vacancies: Number(e.target.value) })}
            className="input-field"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => {
            if (!form.title || !form.description || !form.location) {
              toast.error('Please fill Job Title, Description, and Location first.');
              return;
            }
            setPreviewOpen(true);
          }}
          className="btn-secondary"
        >
          <Eye className="h-4 w-4" />
          Preview Advertisement
        </button>
        <button
          type="button"
          onClick={handlePublish}
          disabled={publishing}
          className="btn-primary"
        >
          <Send className="h-4 w-4" />
          {publishing ? 'Publishing...' : 'Publish Job'}
        </button>
      </div>

      {previewOpen && (
        <JobPreviewModal
          ad={{
            ...form,
            experienceLabel: `${form.experienceMin}-${form.experienceMax} years`,
            salaryDisplay: form.salaryMin
              ? `₹${Number(form.salaryMin).toLocaleString('en-IN')}${
                  form.salaryMax ? ` - ₹${Number(form.salaryMax).toLocaleString('en-IN')}` : ''
                } / ${form.salaryPeriod === 'yearly' ? 'year' : 'month'}`
              : 'Competitive',
          }}
          companyName={user?.company?.companyName || user?.name}
          isVerified={user?.company?.isVerified}
          onClose={() => setPreviewOpen(false)}
          onConfirmPublish={handlePublish}
          publishing={publishing}
        />
      )}
    </div>
  );
}

function ManageJobsView() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/company/jobs');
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

  const toggleStatus = async (job) => {
    const nextStatus = job.status === 'active' ? 'closed' : 'active';
    try {
      await api.patch(`/company/jobs/${job._id}/status`, { status: nextStatus });
      toast.success(`Job marked as ${nextStatus}`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job post and its applications?')) return;
    try {
      await api.delete(`/company/jobs/${id}`);
      toast.success('Job deleted');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return jobs.length === 0 ? (
    <div className="card p-10 text-center text-sm text-slate-500">
      No job posts yet. Create one using Post a Job or the AI Ad Generator!
    </div>
  ) : (
    <div className="space-y-4">
      {jobs.map((job) => (
        <div key={job._id} className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-900">{job.title}</h3>
              {job.aiGenerated && (
                <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                  AI Generated
                </span>
              )}
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  job.status === 'active'
                    ? 'bg-emerald-50 text-emerald-700'
                    : job.status === 'removed'
                    ? 'bg-red-50 text-red-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {job.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {job.location} • {job.employmentType} • {job.salaryDisplay} • {job.applicantsCount} applicants
            </p>
            {job.status === 'removed' && job.removedReason && (
              <p className="text-xs text-red-600 mt-1">Admin Notice: {job.removedReason}</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {job.status !== 'removed' && (
              <button onClick={() => toggleStatus(job)} className="btn-secondary text-xs py-1.5 px-3">
                {job.status === 'active' ? 'Close Post' : 'Reopen Post'}
              </button>
            )}
            <button onClick={() => deleteJob(job._id)} className="btn-danger text-xs py-1.5 px-3">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function ApplicantsView() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [interviewTarget, setInterviewTarget] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    date: '',
    time: '',
    mode: 'Video Call',
    locationOrLink: '',
    notes: '',
  });
  const [contactTarget, setContactTarget] = useState(null);
  const [contactForm, setContactForm] = useState({ subject: '', message: '' });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/company/applications');
      setApplications(data.applications || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (appId, status, extra = {}) => {
    try {
      await api.patch(`/company/applications/${appId}`, { status, ...extra });
      toast.success(`Status updated to ${status} (Email sent to candidate)`);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const submitInterview = async (e) => {
    e.preventDefault();
    await updateStatus(interviewTarget._id, 'Interview Scheduled', {
      interviewDetails: interviewForm,
      note: 'Interview invitation sent',
    });
    setInterviewTarget(null);
  };

  const sendDirectEmail = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/company/applicants/${contactTarget.seeker._id}/contact`, contactForm);
      toast.success(`Email sent to ${contactTarget.seeker.name}`);
      setContactTarget(null);
      setContactForm({ subject: '', message: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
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
      {applications.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">
          No candidate applications received yet.
        </div>
      ) : (
        applications.map((app) => (
          <div key={app._id} className="card p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-slate-900">{app.seeker?.name}</h3>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                    {app.matchScore}% Skill Match
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                    {app.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Applied for <strong>{app.job?.title}</strong> • {app.seeker?.email} •{' '}
                  {app.seeker?.experienceYears || 0} yrs exp
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {app.resumeUrl && (
                  <a
                    href={getAssetUrl(app.resumeUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    Resume <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <button
                  onClick={() => setContactTarget(app)}
                  className="btn-secondary text-xs py-1.5 px-3"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </button>
                <button
                  onClick={() => setInterviewTarget(app)}
                  className="btn-secondary text-xs py-1.5 px-3 border-blue-200 text-blue-700"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Schedule Interview
                </button>
                <select
                  value={app.status}
                  onChange={(e) => updateStatus(app._id, e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                >
                  <option>Applied</option>
                  <option>Under Review</option>
                  <option>Shortlisted</option>
                  <option>Interview Scheduled</option>
                  <option>Accepted</option>
                  <option>Rejected</option>
                </select>
              </div>
            </div>

            {app.coverLetter && (
              <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <strong>Cover Note:</strong> {app.coverLetter}
              </p>
            )}

            <div className="flex flex-wrap gap-1.5 text-xs">
              {(app.matchingSkills || []).map((s) => (
                <span key={s} className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-emerald-700 font-medium">
                  ✓ {s}
                </span>
              ))}
              {(app.missingSkills || []).map((s) => (
                <span key={s} className="rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-amber-700 font-medium">
                  Missing: {s}
                </span>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Schedule Interview Modal */}
      {interviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={submitInterview} className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">
              Schedule Interview — {interviewTarget.seeker?.name}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={interviewForm.date}
                onChange={(e) => setInterviewForm({ ...interviewForm, date: e.target.value })}
                className="input-field"
              />
              <input
                type="time"
                required
                value={interviewForm.time}
                onChange={(e) => setInterviewForm({ ...interviewForm, time: e.target.value })}
                className="input-field"
              />
            </div>
            <select
              value={interviewForm.mode}
              onChange={(e) => setInterviewForm({ ...interviewForm, mode: e.target.value })}
              className="input-field"
            >
              <option>Video Call</option>
              <option>In-Person</option>
              <option>Phone</option>
            </select>
            <input
              type="text"
              required
              placeholder="Meeting Link or Office Address"
              value={interviewForm.locationOrLink}
              onChange={(e) =>
                setInterviewForm({ ...interviewForm, locationOrLink: e.target.value })
              }
              className="input-field"
            />
            <textarea
              rows={2}
              placeholder="Preparation notes (optional)"
              value={interviewForm.notes}
              onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
              className="input-field"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setInterviewTarget(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Send Interview Invite
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Direct Email Modal */}
      {contactTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={sendDirectEmail} className="w-full max-w-md rounded-2xl bg-white p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-slate-900">
              Email {contactTarget.seeker?.name}
            </h3>
            <input
              type="text"
              required
              placeholder="Subject"
              value={contactForm.subject}
              onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
              className="input-field"
            />
            <textarea
              rows={4}
              required
              placeholder="Write your message..."
              value={contactForm.message}
              onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
              className="input-field"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setContactTarget(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Send Email
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function VerificationView() {
  const { refreshUser } = useAuth();
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [documentType, setDocumentType] = useState('Certificate of Incorporation');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/company/verification');
      setInfo(data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!files.length) {
      toast.error('Please select at least one verification document.');
      return;
    }
    const formData = new FormData();
    formData.append('documentType', documentType);
    formData.append('registrationNumber', registrationNumber);
    formData.append('notes', notes);
    Array.from(files).forEach((f) => formData.append('documents', f));

    setSubmitting(true);
    try {
      await api.post('/company/verification', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Documents submitted! Status is now Pending Admin approval.');
      await refreshUser();
      setFiles([]);
      setRegistrationNumber('');
      setNotes('');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !info) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="card p-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            Company Verification Status
            <VerifiedBadge isVerified={info.isVerified} size="lg" showLabel />
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Only administrators can approve business documents and grant the blue Verified badge.
            Uploaded documents remain strictly private.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
            info.isVerified
              ? 'bg-blue-50 text-blue-700 border border-blue-200'
              : info.verificationStatus === 'pending'
              ? 'bg-amber-50 text-amber-800 border border-amber-200'
              : info.verificationStatus === 'rejected'
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          {info.isVerified ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : info.verificationStatus === 'pending' ? (
            <Clock className="h-4 w-4" />
          ) : (
            <XCircle className="h-4 w-4" />
          )}
          {info.isVerified ? 'Verified' : info.verificationStatus.replace('_', ' ').toUpperCase()}
        </span>
      </div>

      {!info.isVerified && info.verificationStatus !== 'pending' && (
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <h3 className="text-base font-bold text-slate-900">Submit Business Registration Documents</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Document Type</label>
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="input-field"
              >
                <option>Certificate of Incorporation</option>
                <option>GST Registration Certificate</option>
                <option>Other Business Registration</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Registration / CIN / GST Number *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 27AABCT1234F1Z5"
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Upload Document(s) — PDF, PNG, JPG (Max 5 MB each)
            </label>
            <input
              type="file"
              multiple
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => setFiles(e.target.files)}
              className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:text-xs file:font-bold file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Notes for Reviewer</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional context about your registration..."
              className="input-field"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary">
            <Upload className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit for Admin Verification'}
          </button>
        </form>
      )}

      {/* Submission History */}
      {info.requests?.length > 0 && (
        <div className="card p-6 space-y-3">
          <h3 className="text-base font-bold text-slate-900">Verification History</h3>
          <div className="divide-y divide-slate-100">
            {info.requests.map((r) => (
              <div key={r._id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-bold text-slate-900">
                    {r.documentType} ({r.registrationNumber})
                  </p>
                  <p className="text-xs text-slate-500">
                    Submitted {new Date(r.createdAt).toLocaleDateString()} • {r.documents?.length || 0} file(s)
                  </p>
                  {r.adminRemarks && (
                    <p className="text-xs text-slate-700 mt-1">
                      <strong>Admin Remarks:</strong> {r.adminRemarks}
                    </p>
                  )}
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 self-start">
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CompanyProfileView() {
  const { refreshUser } = useAuth();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/company/profile');
        setCompany(data.company);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/company/profile', company);
      setCompany(data.company);
      await refreshUser();
      toast.success('Company profile updated!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('logo', file);
    try {
      const { data } = await api.post('/company/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setCompany((c) => ({ ...c, logo: data.logo }));
      await refreshUser();
      toast.success('Company logo updated!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading || !company) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="card p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-4">
          {company.logo?.url ? (
            <img
              src={getAssetUrl(company.logo.url)}
              alt={company.companyName}
              className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Building2 className="h-8 w-8" />
            </div>
          )}
          <div>
            <h2 className="text-base font-bold text-slate-900">{company.companyName}</h2>
            <p className="text-xs text-slate-500">PNG, JPG, or WEBP logo (max 5 MB)</p>
          </div>
        </div>
        <label className="btn-secondary cursor-pointer text-xs">
          <Upload className="h-4 w-4" />
          Upload Logo
          <input type="file" accept=".png,.jpg,.jpeg,.webp" onChange={handleLogoUpload} className="hidden" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Company Name</label>
          <input
            type="text"
            required
            value={company.companyName || ''}
            onChange={(e) => setCompany({ ...company, companyName: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Official Contact Email</label>
          <input
            type="email"
            required
            value={company.officialEmail || ''}
            onChange={(e) => setCompany({ ...company, officialEmail: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Tagline</label>
          <input
            type="text"
            value={company.tagline || ''}
            onChange={(e) => setCompany({ ...company, tagline: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Industry</label>
          <input
            type="text"
            value={company.industry || ''}
            onChange={(e) => setCompany({ ...company, industry: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
          <input
            type="text"
            value={company.location || ''}
            onChange={(e) => setCompany({ ...company, location: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Website</label>
          <input
            type="text"
            value={company.website || ''}
            onChange={(e) => setCompany({ ...company, website: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
          <input
            type="text"
            value={company.phone || ''}
            onChange={(e) => setCompany({ ...company, phone: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Company Size</label>
          <select
            value={company.companySize || '11-50 employees'}
            onChange={(e) => setCompany({ ...company, companySize: e.target.value })}
            className="input-field"
          >
            <option>1-10 employees</option>
            <option>11-50 employees</option>
            <option>51-200 employees</option>
            <option>201-500 employees</option>
            <option>500+ employees</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Company Description</label>
        <textarea
          rows={4}
          value={company.description || ''}
          onChange={(e) => setCompany({ ...company, description: e.target.value })}
          className="input-field"
        />
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save Company Profile'}
        </button>
      </div>
    </form>
  );
}

export default function CompanyDashboard() {
  return (
    <DashboardLayout
      title="Company Dashboard"
      subtitle="AI job posting, applicant tracking & verification management"
      navItems={COMPANY_NAV}
    >
      <Routes>
        <Route index element={<CompanyOverview />} />
        <Route path="ai-generator" element={<AIGeneratorView />} />
        <Route path="post-job" element={<PostJobView />} />
        <Route path="jobs" element={<ManageJobsView />} />
        <Route path="applicants" element={<ApplicantsView />} />
        <Route path="verification" element={<VerificationView />} />
        <Route path="profile" element={<CompanyProfileView />} />
      </Routes>
    </DashboardLayout>
  );
}
