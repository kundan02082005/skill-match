import { Link } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  Search,
  Mail,
  CheckCircle2,
  ArrowRight,
  Building2,
  UserCheck,
  FileCheck2,
  Bot,
  Briefcase,
  Linkedin,
  Twitter,
  Github,
  MapPin,
  Phone,
} from 'lucide-react';
import Logo from '../components/Logo';
import VerifiedBadge from '../components/VerifiedBadge';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();

  const dashboardLink =
    user?.role === 'company'
      ? '/company/dashboard'
      : user?.role === 'admin'
      ? '/admin/dashboard'
      : '/seeker/dashboard';

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo to="/" />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <Link to="/jobs" className="hover:text-blue-600 transition">
              Explore Jobs
            </Link>
            <a href="#features" className="hover:text-blue-600 transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-blue-600 transition">
              How It Works
            </a>
            <a href="#benefits" className="hover:text-blue-600 transition">
              Benefits
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <Link to={dashboardLink} className="btn-primary">
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/seeker/login"
                  className="hidden sm:inline-flex rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
                >
                  Job Seeker Login
                </Link>
                <Link
                  to="/company/login"
                  className="hidden sm:inline-flex rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 transition"
                >
                  Company Login
                </Link>
                <Link to="/seeker/register" className="btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/80 via-white to-slate-50 pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-blue-700 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                AI-Powered Recruitment & Verified Employers
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[52px] lg:leading-[1.12]">
                Find the Right Job.{' '}
                <span className="text-blue-600">Match the Right Talent.</span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-slate-600 leading-relaxed">
                Skill Match connects ambitious professionals with admin-verified companies using
                transparent AI skill compatibility scoring, Gemini-powered job advertisement
                generation, and real-time hiring workflows.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link to={user ? dashboardLink : '/seeker/register'} className="btn-primary px-6 py-3 text-base">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/jobs" className="btn-secondary px-6 py-3 text-base">
                  <Search className="h-4 w-4 text-blue-600" />
                  Explore Jobs
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-blue-600" />
                  Separate Seeker & Company Portals
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-blue-600" />
                  Admin-Approved Verified Badges
                </span>
                <span className="flex items-center gap-1.5">
                  <Bot className="h-4 w-4 text-blue-600" />
                  Google Gemini Job Ad Studio
                </span>
              </div>
            </div>

            {/* Hero Visual Card — Real Domain Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-blue-900/5 space-y-5">
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white font-bold">
                      TN
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-slate-700">
                          TechNova Solutions Pvt Ltd
                        </span>
                        <VerifiedBadge isVerified showLabel />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">MERN Stack Developer</h3>
                      <p className="text-xs text-slate-500">Pune, India • ₹25,000 - ₹38,000 / month</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                    80% AI Match
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                    <p className="font-bold text-slate-800 mb-2">Matching Skills (5/7)</p>
                    <div className="flex flex-wrap gap-1.5">
                      {['HTML', 'CSS', 'JavaScript', 'React.js', 'MongoDB'].map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 font-semibold text-emerald-700"
                        >
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl bg-amber-50/60 p-3.5 border border-amber-100">
                    <p className="font-bold text-amber-800 mb-2">Skill Gap Identified (2)</p>
                    <div className="flex flex-wrap gap-1.5">
                      {['Node.js', 'Express.js'].map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-white border border-amber-200 px-2.5 py-1 font-semibold text-amber-700"
                        >
                          + Learn {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-slate-500">
                    Qualification Fit: <strong className="text-emerald-700">B.Tech Verified</strong>
                  </span>
                  <Link to="/jobs" className="btn-primary py-2 px-4 text-xs">
                    Browse Live Jobs
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Portal Quick Switcher */}
      <section className="border-y border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="card p-6 flex items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                  <UserCheck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Job Seeker Portal</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Upload your resume, get transparent skill-match scores, and track applications.
                  </p>
                </div>
              </div>
              <Link to="/seeker/login" className="btn-primary shrink-0">
                Seeker Login
              </Link>
            </div>

            <div className="card p-6 flex items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Company Recruitment Portal</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Generate job ads with Gemini AI, earn a Verified badge, and hire faster.
                  </p>
                </div>
              </div>
              <Link to="/company/login" className="btn-secondary border-blue-200 text-blue-700 shrink-0">
                Company Login
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Platform Capabilities</p>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
              Built for Transparent, Trustworthy Recruitment
            </h2>
            <p className="mt-3 text-slate-600">
              Every module is engineered to remove guesswork for candidates and streamline hiring for verified companies.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Sparkles,
                title: 'AI Skill Compatibility',
                desc: 'See exact match percentages, matching skills, missing skills, and degree compatibility for every job.',
              },
              {
                icon: Bot,
                title: 'Gemini Ad Generator',
                desc: 'Companies describe hiring needs in plain English and get editable, structured job advertisements via Google Gemini.',
              },
              {
                icon: ShieldCheck,
                title: 'Admin Document Verification',
                desc: 'Companies submit COI or GST certificates privately; only Admin approval unlocks the blue Verified badge.',
              },
              {
                icon: Mail,
                title: 'Automated Email Updates',
                desc: 'Application confirmations, interview invitations, and candidate inquiries powered securely by Nodemailer.',
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card p-6 hover:border-blue-200 transition">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">How It Works</p>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
              From Registration to Interview in 4 Steps
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Create Portal Account',
                desc: 'Register separately as a Job Seeker or an Employer with role-isolated access.',
              },
              {
                step: '02',
                title: 'Build Profile or Verify',
                desc: 'Seekers add skills, education & resume; Companies submit business docs for Admin verification.',
              },
              {
                step: '03',
                title: 'AI Match & Job Ads',
                desc: 'Companies craft ads with Gemini AI; Seekers discover ranked matches & skill gaps.',
              },
              {
                step: '04',
                title: 'Apply & Schedule',
                desc: 'Apply in one click, track status milestones, and receive email interview invitations.',
              },
            ].map((item) => (
              <div key={item.step} className="card p-6 relative">
                <span className="text-xs font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                  STEP {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-8">
              <div className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white">
                <Briefcase className="h-4 w-4" />
                For Job Seekers
              </div>
              <h3 className="mt-4 text-2xl font-bold text-slate-900">
                Know Exactly Where You Stand Before You Apply
              </h3>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                {[
                  'Transparent compatibility percentage & missing-skill highlights',
                  'Advanced multi-filter job search engine across title, skills, salary & location',
                  'Blue verification badges so you apply only to genuine, admin-checked companies',
                  'Real-time application tracking, saved jobs, and direct company inquiries',
                ].map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <Link to="/seeker/register" className="btn-primary mt-7">
                Create Seeker Account
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8">
              <div className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white">
                <FileCheck2 className="h-4 w-4" />
                For Companies
              </div>
              <h3 className="mt-4 text-2xl font-bold text-slate-900">
                Draft Professional Ads & Shortlist Top Matches Fast
              </h3>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                {[
                  'Google Gemini AI Advertisement Generator with full edit & preview control',
                  'Applicants automatically ranked by skill, degree & experience compatibility',
                  'Private document verification workflow earning a trusted blue badge',
                  'One-click interview scheduling & candidate email notifications via Nodemailer',
                ].map((b) => (
                  <li key={b} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <Link to="/company/register" className="btn-secondary mt-7 border-slate-300">
                Register Your Company
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="space-y-3">
              <Logo to="/" dark />
              <p className="text-xs leading-relaxed text-slate-400">
                Skill Match is an AI-powered job recruitment and skill matching platform connecting
                verified employers with qualified talent.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold text-white mb-3">Portals</h4>
              <ul className="space-y-2 text-xs">
                <li><Link to="/jobs" className="hover:text-white">Explore Jobs</Link></li>
                <li><Link to="/seeker/login" className="hover:text-white">Job Seeker Login</Link></li>
                <li><Link to="/company/login" className="hover:text-white">Company Login</Link></li>
                <li><Link to="/admin/login" className="hover:text-white">Admin Portal</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-white mb-3">Contact Us</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-blue-400" /> support@skillmatch.in</li>
                <li className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-blue-400" /> +91 20 4852 1000</li>
                <li className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-blue-400" /> Hinjewadi Phase II, Pune, India</li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-white mb-3">Connect</h4>
              <div className="flex items-center gap-3">
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="rounded-lg bg-slate-800 p-2 hover:bg-blue-600 transition">
                  <Linkedin className="h-4 w-4 text-white" />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noreferrer" className="rounded-lg bg-slate-800 p-2 hover:bg-blue-600 transition">
                  <Twitter className="h-4 w-4 text-white" />
                </a>
                <a href="https://github.com" target="_blank" rel="noreferrer" className="rounded-lg bg-slate-800 p-2 hover:bg-blue-600 transition">
                  <Github className="h-4 w-4 text-white" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} Skill Match. All rights reserved.</p>
            <p>Built with MERN Stack, Google Gemini AI, Cloudinary & Nodemailer.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
