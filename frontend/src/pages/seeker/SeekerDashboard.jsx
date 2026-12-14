import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import {
  Sparkles,
  Search,
  Bookmark,
  ClipboardList,
  UserCircle,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  Calendar,
  ExternalLink,
  Loader2,
  SlidersHorizontal,
  ShieldCheck,
  Briefcase,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../components/DashboardLayout';
import JobCard from '../../components/JobCard';
import JobDetailModal from '../../components/JobDetailModal';
import VerifiedBadge from '../../components/VerifiedBadge';
import api, { getAssetUrl, getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const SEEKER_NAV = [
  { to: '/seeker/dashboard', label: 'AI Recommendations', icon: Sparkles, end: true },
  { to: '/seeker/dashboard/search', label: 'Search Jobs', icon: Search },
  { to: '/seeker/dashboard/saved', label: 'Saved Jobs', icon: Bookmark },
  { to: '/seeker/dashboard/applications', label: 'My Applications', icon: ClipboardList },
  { to: '/seeker/dashboard/profile', label: 'Profile, Skills & Resume', icon: UserCircle },
];

function RecommendationsView({ onViewJob, onApply, onToggleSave }) {
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/seeker/recommendations');
      setRecs(data.recommendations || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (jobId) => {
    await onToggleSave(jobId);
    setRecs((prev) => prev.map((j) => (j._id === jobId ? { ...j, isSaved: !j.isSaved } : j)));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white shadow-md">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-100">
          <Sparkles className="h-4 w-4" />
          AI Skill Matching Engine
        </div>
        <h2 className="mt-1 text-xl sm:text-2xl font-extrabold">
          Personalized Job Recommendations
        </h2>
        <p className="mt-1 text-sm text-blue-100 max-w-2xl">
          Ranked transparently by your technical &amp; soft skills (70%), educational qualification
          fit (15%), and experience (15%). Click any card to inspect matching and missing skills.
        </p>
      </div>

      {recs.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">
          No active jobs available right now. Check back soon!
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {recs.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              onViewDetails={onViewJob}
              onApply={onViewJob}
              onToggleSave={handleSave}
              showMatch
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SeekerSearchView({ onViewJob, onToggleSave }) {
  const [filters, setFilters] = useState({
    title: '',
    skills: '',
    qualification: '',
    experience: '',
    location: '',
    salaryMin: '',
    salaryMax: '',
    employmentType: 'All',
    verifiedOnly: false,
  });
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const search = async (f = filters) => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(f).forEach(([k, v]) => {
        if (v !== '' && v !== 'All' && v !== false) params[k] = v;
      });
      const { data } = await api.get('/jobs', { params });
      setJobs(data.jobs || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search();
  }, []);

  const handleSave = async (jobId) => {
    await onToggleSave(jobId);
    setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, isSaved: !j.isSaved } : j)));
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          search(filters);
        }}
        className="card p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
          <SlidersHorizontal className="h-4 w-4 text-blue-600" />
          Advanced Job Search
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Job title"
            value={filters.title}
            onChange={(e) => setFilters({ ...filters, title: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Required skills (React, MongoDB)"
            value={filters.skills}
            onChange={(e) => setFilters({ ...filters, skills: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Qualification (B.Tech, MCA)"
            value={filters.qualification}
            onChange={(e) => setFilters({ ...filters, qualification: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Location (Pune, Remote)"
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            className="input-field"
          />
          <input
            type="number"
            min="0"
            placeholder="Experience (years)"
            value={filters.experience}
            onChange={(e) => setFilters({ ...filters, experience: e.target.value })}
            className="input-field"
          />
          <input
            type="number"
            min="0"
            placeholder="Min Salary (₹)"
            value={filters.salaryMin}
            onChange={(e) => setFilters({ ...filters, salaryMin: e.target.value })}
            className="input-field"
          />
          <input
            type="number"
            min="0"
            placeholder="Max Salary (₹)"
            value={filters.salaryMax}
            onChange={(e) => setFilters({ ...filters, salaryMax: e.target.value })}
            className="input-field"
          />
          <select
            value={filters.employmentType}
            onChange={(e) => setFilters({ ...filters, employmentType: e.target.value })}
            className="input-field"
          >
            <option value="All">All Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Internship">Internship</option>
            <option value="Contract">Contract</option>
            <option value="Remote">Remote</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.verifiedOnly}
              onChange={(e) => setFilters({ ...filters, verifiedOnly: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            <ShieldCheck className="h-4 w-4 text-blue-600" />
            Verified Companies Only
          </label>
          <button type="submit" className="btn-primary">
            <Search className="h-4 w-4" />
            Search Jobs
          </button>
        </div>
      </form>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">
          No jobs found matching your filters.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {jobs.map((job) => (
            <JobCard
              key={job._id}
              job={job}
              onViewDetails={onViewJob}
              onApply={onViewJob}
              onToggleSave={handleSave}
              showMatch
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SavedJobsView({ onViewJob, onToggleSave }) {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/seeker/saved-jobs');
      setSavedJobs(data.savedJobs || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUnsave = async (jobId) => {
    await onToggleSave(jobId);
    setSavedJobs((prev) => prev.filter((j) => j._id !== jobId));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return savedJobs.length === 0 ? (
    <div className="card p-12 text-center">
      <Bookmark className="mx-auto h-10 w-10 text-slate-300 mb-3" />
      <h3 className="text-base font-bold text-slate-900">No saved jobs yet</h3>
      <p className="mt-1 text-sm text-slate-500">
        Bookmark interesting jobs while browsing to review or apply later.
      </p>
    </div>
  ) : (
    <div className="grid gap-5 md:grid-cols-2">
      {savedJobs.map((job) => (
        <JobCard
          key={job._id}
          job={job}
          onViewDetails={onViewJob}
          onApply={onViewJob}
          onToggleSave={handleUnsave}
          showMatch
        />
      ))}
    </div>
  );
}

function ApplicationsView() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/seeker/applications');
        setApps(data.applications || []);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const statusColors = {
    Applied: 'bg-slate-100 text-slate-700',
    'Under Review': 'bg-blue-50 text-blue-700 border border-blue-200',
    Shortlisted: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    'Interview Scheduled': 'bg-amber-50 text-amber-800 border border-amber-200',
    Accepted: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    Rejected: 'bg-red-50 text-red-700 border border-red-200',
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return apps.length === 0 ? (
    <div className="card p-12 text-center">
      <Briefcase className="mx-auto h-10 w-10 text-slate-300 mb-3" />
      <h3 className="text-base font-bold text-slate-900">No applications submitted yet</h3>
      <p className="mt-1 text-sm text-slate-500">
        Explore recommended jobs and submit your first application!
      </p>
    </div>
  ) : (
    <div className="space-y-4">
      {apps.map((app) => (
        <div key={app._id} className="card p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  {app.job?.title || 'Job Position'}
                </h3>
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                  {app.matchScore}% Match
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1 text-sm text-slate-600">
                <span>{app.company?.companyName}</span>
                <VerifiedBadge isVerified={app.company?.isVerified} />
                <span className="text-slate-400">•</span>
                <span className="text-xs text-slate-500">{app.job?.location}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  statusColors[app.status] || 'bg-slate-100 text-slate-700'
                }`}
              >
                {app.status}
              </span>
              <span className="text-xs text-slate-400">
                {new Date(app.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {app.status === 'Interview Scheduled' && app.interviewDetails && (
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-slate-800 space-y-1">
              <p className="font-bold text-blue-800 flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                Interview Scheduled
              </p>
              <p>
                <strong>Date &amp; Time:</strong> {app.interviewDetails.date} at{' '}
                {app.interviewDetails.time} ({app.interviewDetails.mode})
              </p>
              <p>
                <strong>Link / Venue:</strong> {app.interviewDetails.locationOrLink}
              </p>
              {app.interviewDetails.notes && <p><strong>Notes:</strong> {app.interviewDetails.notes}</p>}
            </div>
          )}

          {app.statusHistory?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-500">
              {app.statusHistory.map((h, i) => (
                <span key={i} className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5">
                  <CheckCircle2 className="h-3 w-3 text-blue-600" />
                  {h.status} ({new Date(h.updatedAt).toLocaleDateString()})
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function SeekerProfileView() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [newTechSkill, setNewTechSkill] = useState('');
  const [newSoftSkill, setNewSoftSkill] = useState('');
  const [eduForm, setEduForm] = useState({
    degree: '',
    fieldOfStudy: '',
    institution: '',
    startYear: '',
    endYear: '',
    grade: '',
  });
  const [expForm, setExpForm] = useState({
    title: '',
    company: '',
    location: '',
    startDate: '',
    endDate: '',
    description: '',
  });

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/seeker/profile');
        setProfile(data.profile);
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const saveProfile = async (updatedData = profile) => {
    setSaving(true);
    try {
      const { data } = await api.put('/seeker/profile', updatedData);
      setProfile(data.profile);
      await refreshUser();
      toast.success('Profile saved successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    setUploadingResume(true);
    try {
      const { data } = await api.post('/seeker/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile((p) => ({ ...p, resume: data.resume }));
      await refreshUser();
      toast.success('Resume uploaded!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploadingResume(false);
    }
  };

  const addTechSkill = () => {
    const val = newTechSkill.trim();
    if (!val) return;
    if (!profile.technicalSkills.includes(val)) {
      setProfile({ ...profile, technicalSkills: [...profile.technicalSkills, val] });
    }
    setNewTechSkill('');
  };

  const addSoftSkill = () => {
    const val = newSoftSkill.trim();
    if (!val) return;
    if (!profile.softSkills.includes(val)) {
      setProfile({ ...profile, softSkills: [...profile.softSkills, val] });
    }
    setNewSoftSkill('');
  };

  const addEducation = () => {
    if (!eduForm.degree || !eduForm.institution) {
      toast.error('Degree and institution are required.');
      return;
    }
    setProfile({
      ...profile,
      education: [...(profile.education || []), eduForm],
    });
    setEduForm({ degree: '', fieldOfStudy: '', institution: '', startYear: '', endYear: '', grade: '' });
  };

  const addExperience = () => {
    if (!expForm.title || !expForm.company) {
      toast.error('Job title and company are required.');
      return;
    }
    setProfile({
      ...profile,
      experiences: [...(profile.experiences || []), expForm],
    });
    setExpForm({ title: '', company: '', location: '', startDate: '', endDate: '', description: '' });
  };

  if (loading || !profile) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Resume Upload Card */}
      <div className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Resume / CV</h2>
          {profile.resume?.url ? (
            <div className="mt-1 flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4" />
              <span>{profile.resume.originalName}</span>
              <a
                href={getAssetUrl(profile.resume.url)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 underline ml-2"
              >
                View Resume <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ) : (
            <p className="mt-1 text-xs text-slate-500">Upload PDF, DOC, or DOCX (max 5 MB)</p>
          )}
        </div>

        <label className="btn-primary cursor-pointer">
          <Upload className="h-4 w-4" />
          <span>{uploadingResume ? 'Uploading...' : 'Upload New Resume'}</span>
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleResumeUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* Personal Details */}
      <div className="card p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Basic Profile &amp; Preferences</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={profile.name || ''}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Headline</label>
            <input
              type="text"
              placeholder="e.g. MERN Stack Developer"
              value={profile.headline || ''}
              onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Phone</label>
            <input
              type="text"
              value={profile.phone || ''}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Total Experience (Years)</label>
            <input
              type="number"
              min="0"
              max="50"
              value={profile.experienceYears ?? 0}
              onChange={(e) => setProfile({ ...profile, experienceYears: Number(e.target.value) })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Current Location</label>
            <input
              type="text"
              value={profile.currentLocation || ''}
              onChange={(e) => setProfile({ ...profile, currentLocation: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Job Location</label>
            <input
              type="text"
              value={profile.preferredLocation || ''}
              onChange={(e) => setProfile({ ...profile, preferredLocation: e.target.value })}
              className="input-field"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Professional Summary</label>
          <textarea
            rows={3}
            value={profile.bio || ''}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            className="input-field"
          />
        </div>
      </div>

      {/* Skills Management */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Technical Skills</h2>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. React.js, Node.js, Python"
              value={newTechSkill}
              onChange={(e) => setNewTechSkill(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTechSkill())}
              className="input-field"
            />
            <button type="button" onClick={addTechSkill} className="btn-primary shrink-0">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {(profile.technicalSkills || []).map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-semibold text-blue-700"
              >
                {skill}
                <button
                  type="button"
                  onClick={() =>
                    setProfile({
                      ...profile,
                      technicalSkills: profile.technicalSkills.filter((s) => s !== skill),
                    })
                  }
                  className="hover:text-red-600"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="card p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Non-Technical / Soft Skills</h2>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. Communication, Leadership"
              value={newSoftSkill}
              onChange={(e) => setNewSoftSkill(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSoftSkill())}
              className="input-field"
            />
            <button type="button" onClick={addSoftSkill} className="btn-primary shrink-0">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {(profile.softSkills || []).map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
              >
                {skill}
                <button
                  type="button"
                  onClick={() =>
                    setProfile({
                      ...profile,
                      softSkills: profile.softSkills.filter((s) => s !== skill),
                    })
                  }
                  className="hover:text-red-600"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Education Management */}
      <div className="card p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Educational Qualifications</h2>
        <div className="space-y-2.5">
          {(profile.education || []).map((edu, idx) => (
            <div
              key={edu._id || idx}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
            >
              <div>
                <p className="font-bold text-slate-900">
                  {edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}
                </p>
                <p className="text-xs text-slate-600">
                  {edu.institution} {edu.endYear ? `• Class of ${edu.endYear}` : ''}{' '}
                  {edu.grade ? `• ${edu.grade}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setProfile({
                    ...profile,
                    education: profile.education.filter((_, i) => i !== idx),
                  })
                }
                className="text-slate-400 hover:text-red-600 p-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-3 pt-2 border-t border-slate-100">
          <input
            type="text"
            placeholder="Degree (e.g. B.Tech, MCA)"
            value={eduForm.degree}
            onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Field of Study (e.g. Computer Science)"
            value={eduForm.fieldOfStudy}
            onChange={(e) => setEduForm({ ...eduForm, fieldOfStudy: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="University / College"
            value={eduForm.institution}
            onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
            className="input-field"
          />
          <input
            type="number"
            placeholder="Graduation Year"
            value={eduForm.endYear}
            onChange={(e) => setEduForm({ ...eduForm, endYear: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Grade / CGPA"
            value={eduForm.grade}
            onChange={(e) => setEduForm({ ...eduForm, grade: e.target.value })}
            className="input-field"
          />
          <button type="button" onClick={addEducation} className="btn-secondary">
            <Plus className="h-4 w-4" />
            Add Qualification
          </button>
        </div>
      </div>

      {/* Work Experience Management */}
      <div className="card p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Work Experience</h2>
        <div className="space-y-2.5">
          {(profile.experiences || []).map((exp, idx) => (
            <div
              key={exp._id || idx}
              className="flex items-start justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
            >
              <div>
                <p className="font-bold text-slate-900">
                  {exp.title} — {exp.company}
                </p>
                <p className="text-xs text-slate-500">
                  {exp.startDate} to {exp.endDate || 'Present'} {exp.location ? `• ${exp.location}` : ''}
                </p>
                {exp.description && <p className="mt-1 text-xs text-slate-600">{exp.description}</p>}
              </div>
              <button
                type="button"
                onClick={() =>
                  setProfile({
                    ...profile,
                    experiences: profile.experiences.filter((_, i) => i !== idx),
                  })
                }
                className="text-slate-400 hover:text-red-600 p-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-3 pt-2 border-t border-slate-100">
          <input
            type="text"
            placeholder="Role Title"
            value={expForm.title}
            onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Company Name"
            value={expForm.company}
            onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Duration (e.g. 2023 - 2024)"
            value={expForm.startDate}
            onChange={(e) => setExpForm({ ...expForm, startDate: e.target.value })}
            className="input-field"
          />
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Brief responsibilities..."
            value={expForm.description}
            onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
            className="input-field"
          />
          <button type="button" onClick={addExperience} className="btn-secondary shrink-0">
            <Plus className="h-4 w-4" />
            Add Experience
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <button onClick={() => saveProfile()} disabled={saving} className="btn-primary px-8">
          {saving ? 'Saving Profile...' : 'Save All Profile Changes'}
        </button>
      </div>
    </div>
  );
}

export default function SeekerDashboard() {
  const [selectedJob, setSelectedJob] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleApply = async (job, coverLetter = '') => {
    try {
      await api.post(`/seeker/jobs/${job._id}/apply`, { coverLetter });
      toast.success(`Applied to ${job.title}! Confirmation email sent.`);
      setSelectedJob(null);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleToggleSave = async (jobId) => {
    try {
      const { data } = await api.post(`/seeker/saved-jobs/${jobId}`);
      toast.success(data.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleReportJob = async (job) => {
    const reason = window.prompt('Reason for reporting this company/job:');
    if (!reason) return;
    try {
      await api.post(`/jobs/companies/${job.company._id}/report`, {
        reason,
        jobId: job._id,
      });
      toast.success('Report submitted to Admin team.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="Job Seeker Dashboard"
      subtitle="AI-powered job matching, search, saved roles & application tracker"
      navItems={SEEKER_NAV}
    >
      <Routes key={refreshKey}>
        <Route
          index
          element={
            <RecommendationsView
              onViewJob={setSelectedJob}
              onApply={handleApply}
              onToggleSave={handleToggleSave}
            />
          }
        />
        <Route
          path="search"
          element={<SeekerSearchView onViewJob={setSelectedJob} onToggleSave={handleToggleSave} />}
        />
        <Route
          path="saved"
          element={<SavedJobsView onViewJob={setSelectedJob} onToggleSave={handleToggleSave} />}
        />
        <Route path="applications" element={<ApplicationsView />} />
        <Route path="profile" element={<SeekerProfileView />} />
      </Routes>

      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onApply={handleApply}
          onReport={handleReportJob}
        />
      )}
    </DashboardLayout>
  );
}
