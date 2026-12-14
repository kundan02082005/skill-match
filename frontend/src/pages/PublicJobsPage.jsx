import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, ShieldCheck, Loader2, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../components/Logo';
import JobCard from '../components/JobCard';
import JobDetailModal from '../components/JobDetailModal';
import api, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function PublicJobsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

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
  const [selectedJob, setSelectedJob] = useState(null);

  const fetchJobs = async (customFilters = filters) => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(customFilters).forEach(([k, v]) => {
        if (v !== '' && v !== 'All' && v !== false) {
          params[k] = v;
        }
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
    fetchJobs();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs(filters);
  };

  const handleReset = () => {
    const empty = {
      title: '',
      skills: '',
      qualification: '',
      experience: '',
      location: '',
      salaryMin: '',
      salaryMax: '',
      employmentType: 'All',
      verifiedOnly: false,
    };
    setFilters(empty);
    fetchJobs(empty);
  };

  const handleApply = async (job, coverLetter = '') => {
    if (!user) {
      toast.error('Please log in as a Job Seeker to apply.');
      navigate('/seeker/login');
      return;
    }
    if (user.role !== 'seeker') {
      toast.error('Only Job Seeker accounts can apply for jobs.');
      return;
    }
    try {
      await api.post(`/seeker/jobs/${job._id}/apply`, { coverLetter });
      toast.success(`Applied to ${job.title}! Confirmation email sent.`);
      setSelectedJob(null);
      fetchJobs();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleToggleSave = async (jobId) => {
    if (!user || user.role !== 'seeker') {
      toast.error('Log in as a Job Seeker to save jobs.');
      navigate('/seeker/login');
      return;
    }
    try {
      const { data } = await api.post(`/seeker/saved-jobs/${jobId}`);
      toast.success(data.message);
      setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, isSaved: data.saved } : j)));
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo to="/" />
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to={
                  user.role === 'company'
                    ? '/company/dashboard'
                    : user.role === 'admin'
                    ? '/admin/dashboard'
                    : '/seeker/dashboard'
                }
                className="btn-primary"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/seeker/login" className="btn-secondary">
                  Seeker Login
                </Link>
                <Link to="/company/login" className="btn-primary">
                  Company Login
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Advanced Job Search Engine
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search verified employers by job title, required skills, qualifications, experience, salary, and location.
          </p>
        </div>

        {/* Search & Filters Form */}
        <form onSubmit={handleSearch} className="card p-5 mb-8 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <SlidersHorizontal className="h-4 w-4 text-blue-600" />
            Filter Opportunities
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              placeholder="Job title or keyword (e.g. MERN)"
              value={filters.title}
              onChange={(e) => setFilters({ ...filters, title: e.target.value })}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Skills (e.g. React, Node.js)"
              value={filters.skills}
              onChange={(e) => setFilters({ ...filters, skills: e.target.value })}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Qualification (e.g. B.Tech, MCA)"
              value={filters.qualification}
              onChange={(e) => setFilters({ ...filters, qualification: e.target.value })}
              className="input-field"
            />
            <input
              type="text"
              placeholder="Location (e.g. Pune, Remote)"
              value={filters.location}
              onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              className="input-field"
            />
            <input
              type="number"
              min="0"
              placeholder="Your Experience (years)"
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
              <option value="All">All Employment Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
              <option value="Remote">Remote</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.verifiedOnly}
                onChange={(e) => setFilters({ ...filters, verifiedOnly: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              Verified Companies Only
            </label>

            <div className="flex items-center gap-2.5">
              <button type="button" onClick={handleReset} className="btn-secondary">
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
              <button type="submit" className="btn-primary">
                <Search className="h-4 w-4" />
                Search Jobs
              </button>
            </div>
          </div>
        </form>

        {/* Results */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-3" />
            <p className="text-sm font-medium">Searching matching jobs...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="card p-12 text-center">
            <Briefcase className="mx-auto h-10 w-10 text-slate-300 mb-3" />
            <h3 className="text-lg font-bold text-slate-900">No jobs matched your filters</h3>
            <p className="mt-1 text-sm text-slate-500">
              Try broadening your skills, salary range, or location criteria.
            </p>
            <button onClick={handleReset} className="btn-primary mt-4">
              Show All Active Jobs
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onViewDetails={setSelectedJob}
                onApply={(j) => setSelectedJob(j)}
                onToggleSave={handleToggleSave}
                showMatch={user?.role === 'seeker'}
              />
            ))}
          </div>
        )}
      </div>

      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          onClose={() => setSelectedJob(null)}
          onApply={handleApply}
        />
      )}
    </div>
  );
}
