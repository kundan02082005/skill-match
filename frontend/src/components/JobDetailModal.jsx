import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  MapPin,
  Briefcase,
  IndianRupee,
  GraduationCap,
  Users,
  Calendar,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Flag,
} from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';
import { getAssetUrl } from '../api/client';

export default function JobDetailModal({ job, onClose, onApply, onReport }) {
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!job) return null;
  const company = job.company || {};
  const match = job.match;

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onApply(job, coverLetter);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            {company.logo?.url ? (
              <img
                src={getAssetUrl(company.logo.url)}
                alt={company.companyName}
                className="h-12 w-12 rounded-xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Building2 className="h-6 w-6" />
              </div>
            )}
            <div>
              <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  to={`/companies/${company._id}`}
                  className="text-sm font-semibold text-blue-600 hover:underline"
                >
                  {company.companyName}
                </Link>
                <VerifiedBadge isVerified={company.isVerified} showLabel />
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Quick Meta Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-xl bg-slate-50 p-4 border border-slate-100 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <MapPin className="h-4 w-4 text-blue-600 shrink-0" />
              <span>{job.location}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <IndianRupee className="h-4 w-4 text-blue-600 shrink-0" />
              <span>{job.salaryDisplay || 'Competitive'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Briefcase className="h-4 w-4 text-blue-600 shrink-0" />
              <span>{job.employmentType} ({job.experienceLabel})</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <GraduationCap className="h-4 w-4 text-blue-600 shrink-0" />
              <span>{job.requiredQualifications?.join(', ') || 'Any Graduate'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Users className="h-4 w-4 text-blue-600 shrink-0" />
              <span>{job.vacancies || 1} Vacancies</span>
            </div>
            {job.applicationDeadline && (
              <div className="flex items-center gap-2 text-slate-700">
                <Calendar className="h-4 w-4 text-blue-600 shrink-0" />
                <span>Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}</span>
              </div>
            )}
          </div>

          {/* Transparent AI Compatibility Breakdown */}
          {match && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">
                    AI Compatibility Breakdown
                  </h3>
                </div>
                <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
                  {match.matchScore}% Overall Match
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-white p-3 border border-slate-200">
                  <p className="font-bold text-emerald-700 flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Matching Skills ({match.matchingSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {match.matchingSkills.length > 0 ? (
                      match.matchingSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded bg-emerald-50 px-2 py-0.5 text-emerald-700 border border-emerald-200 font-medium"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500">No overlapping skills detected yet</span>
                    )}
                  </div>
                </div>

                <div className="rounded-lg bg-white p-3 border border-slate-200">
                  <p className="font-bold text-amber-700 flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="h-4 w-4" />
                    Missing Skills ({match.missingSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {match.missingSkills.length > 0 ? (
                      match.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded bg-amber-50 px-2 py-0.5 text-amber-700 border border-amber-200 font-medium"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-emerald-700 font-medium">
                        You meet all listed skill requirements!
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 pt-1">
                <span>
                  <strong>Qualification Fit:</strong>{' '}
                  {match.qualificationMatch ? (
                    <span className="text-emerald-700 font-semibold">Compatible</span>
                  ) : (
                    <span className="text-amber-700 font-semibold">Partial / Check degree</span>
                  )}{' '}
                  ({match.qualificationReason})
                </span>
                <span className="text-slate-500">
                  Formula: 70% Skills ({match.breakdown?.skillScore}%) + 15% Qualification + 15% Experience
                </span>
              </div>
            </div>
          )}

          {/* Description */}
          {job.companyIntro && (
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-1.5">About the Company</h4>
              <p className="text-sm text-slate-600 leading-relaxed">{job.companyIntro}</p>
            </div>
          )}

          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-1.5">Job Description</h4>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{job.description}</p>
          </div>

          {job.responsibilities?.length > 0 && (
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-1.5">Key Responsibilities</h4>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600">
                {job.responsibilities.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 mb-2">Required Technical Skills</h4>
              <div className="flex flex-wrap gap-1.5">
                {(job.requiredTechnicalSkills || []).map((s) => (
                  <span
                    key={s}
                    className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            {job.requiredSoftSkills?.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2">Required Soft Skills</h4>
                <div className="flex flex-wrap gap-1.5">
                  {job.requiredSoftSkills.map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {job.applicationInstructions && (
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-sm text-slate-700">
              <strong className="text-slate-900">Application Instructions: </strong>
              {job.applicationInstructions}
            </div>
          )}

          {/* Apply Section */}
          {job.hasApplied ? (
            <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 p-4">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                <CheckCircle2 className="h-5 w-5" />
                <span>You have already applied ({job.applicationStatus})</span>
              </div>
              <Link to="/seeker/dashboard/applications" className="text-xs font-bold text-emerald-700 underline">
                Track Application
              </Link>
            </div>
          ) : (
            <form onSubmit={handleApplySubmit} className="border-t border-slate-200 pt-4 space-y-3">
              <label className="block text-sm font-bold text-slate-900">
                Cover Note (Optional)
              </label>
              <textarea
                rows={3}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Briefly highlight why you are a great fit for this role..."
                className="input-field"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Link
                    to={`/companies/${company._id}`}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    View Company Profile & Contact
                  </Link>
                  {onReport && (
                    <button
                      type="button"
                      onClick={() => onReport(job)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600"
                    >
                      <Flag className="h-3.5 w-3.5" />
                      Report Post
                    </button>
                  )}
                </div>
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? 'Submitting Application...' : 'Submit Application'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
