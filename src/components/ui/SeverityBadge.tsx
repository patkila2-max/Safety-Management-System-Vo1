import { SEVERITY_COLORS } from '../../types';

interface SeverityBadgeProps {
  level: string;
}

export default function SeverityBadge({ level }: SeverityBadgeProps) {
  const colorClass = SEVERITY_COLORS[level] ?? 'bg-slate-100 text-slate-700';
  return (
    <span className={`inline-flex items-center rounded-full text-xs px-2 py-0.5 font-semibold ${colorClass}`}>
      {level}
    </span>
  );
}
