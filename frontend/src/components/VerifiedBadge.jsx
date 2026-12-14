import { BadgeCheck } from 'lucide-react';

export default function VerifiedBadge({ isVerified, size = 'sm', showLabel = false }) {
  if (!isVerified) return null;

  const iconSize = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';

  return (
    <span
      title="Verified Company (Approved by Skill Match Admin)"
      className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 border border-blue-200"
    >
      <BadgeCheck className={`${iconSize} text-blue-600 fill-blue-600 stroke-white shrink-0`} />
      {showLabel && <span>Verified</span>}
    </span>
  );
}
