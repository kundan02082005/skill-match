import {
  MapPin,
  Briefcase,
  IndianRupee,
  GraduationCap,
  Bookmark,
  Sparkles,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import VerifiedBadge from './VerifiedBadge';
import { getAssetUrl } from '../api/client';

export default function JobCard({ job, onViewDetails, onApply, onToggleSave, showMatch = true }) {
  const company = job.company || {};
  const match = job.match;

  return (
    <div className="card p-5 flex flex-col justify-between transition hover:border-blue-200 hover:shadow-md">
      <div>
        {/* Top Row: Company + Save / Match */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {company.logo?.url ? (
              <img
                src={getAssetUrl(company.logo.url)}
                alt={company.companyName}
                className="h-12 w-12 rounded-xl border border-slate-200 object-cover bg-white shrink-0"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shrink-0">
                <Building2 className="h-6 w-6" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Link
                  to={`/companies/${company._id}`}
                  className="text-sm font-semibold text-slate-600 hover:text-blue-600 truncate"
                >
                  {company.companyName || 'Company'}
                </Link>
                <VerifiedBadge isVerified={company.isVerified} showLabel />
              </div>
              <h3
                onClick={() => onViewDetails(job)}
                className="mt-0.5 cursor-pointer text-base font-bold text-slate-900 hover:text-blue-600 transition line-clamp-1"
              >
                {job.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showMatch && match && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                  match.matchScore >= 75
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : match.matchScore >= 50
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                <Sparkles className="h-3 w-3" />
                {match.matchScore}% Match
              </span>
            )}
            {onToggleSave && (
              <button
                onClick={() => onToggleSave(job._id)}
                title={job.isSaved ? 'Remove from Saved Jobs' : 'Save Job'}
                className={`rounded-lg border p-2 transition ${
                  job.isSaved
                    ? 'border-blue-200 bg-blue-50 text-blue-600'
                    : 'border-slate-200 bg-white text-slate-400 hover:text-blue-600'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${job.isSaved ? 'fill-blue-600' : ''}`} />
              </button>
            )}
          </div>
        </div>

        {/* Key Metadata */}
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{job.location}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <IndianRupee className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{job.salaryDisplay || 'Competitive'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Briefcase className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {job.experienceLabel || `${job.experienceMin}-${job.experienceMax} yrs`} • {job.employmentType}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <GraduationCap className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {job.requiredQualifications?.length
                ? job.requiredQualifications.join(', ')
                : 'Any Graduate'}
            </span>
          </div>
        </div>

        {/* Required Skills */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {(job.requiredTechnicalSkills || []).slice(0, 5).map((skill) => {
            const isMatched = match?.matchingSkills?.includes(skill);
            return (
              <span
                key={skill}
                className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                  isMatched
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {skill}
              </span>
            );
          })}
          {(job.requiredTechnicalSkills || []).length > 5 && (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
              +{job.requiredTechnicalSkills.length - 5} more
            </span>
          )}
        </div>

        {/* Missing Skills Hint if logged in as seeker */}
        {showMatch && match && match.missingSkills?.length > 0 && (
          <p className="mt-2.5 text-xs text-amber-700 bg-amber-50/70 border border-amber-100 rounded-md px-2.5 py-1.5">
            <span className="font-semibold">Missing skills:</span>{' '}
            {match.missingSkills.slice(0, 3).join(', ')}
            {match.missingSkills.length > 3 ? ` +${match.missingSkills.length - 3} more` : ''}
          </p>
        )}
      </div>

      {/* Footer Buttons */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          onClick={() => onViewDetails(job)}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          View Full Details →
        </button>

        {job.hasApplied ? (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Applied ({job.applicationStatus || 'Submitted'})
          </span>
        ) : (
          <button onClick={() => onApply(job)} className="btn-primary py-1.5 px-3.5 text-xs">
            Apply Now
          </button>
        )}
      </div>
    </div>
  );
}
