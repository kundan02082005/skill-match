import { Link } from 'react-router-dom';

export default function Logo({ to = '/', dark = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 shadow-sm shadow-blue-600/25 transition-transform group-hover:scale-105">
        <svg
          className="h-5 w-5 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2L4 6.5v11L12 22l8-4.5v-11L12 2z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
          Skill<span className="text-blue-600">Match</span>
        </span>
      </div>
    </Link>
  );
}
