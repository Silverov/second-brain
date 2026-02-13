interface StatsCardProps {
  icon: string;
  label: string;
  value: string;
  change: string;
  color: 'primary' | 'secondary' | 'accent' | 'success';
}

const colorClasses = {
  primary: 'from-[#8b5cf6] to-[#6366f1]',
  secondary: 'from-[#06b6d4] to-[#0891b2]',
  accent: 'from-[#f472b6] to-[#ec4899]',
  success: 'from-[#22c55e] to-[#16a34a]',
};

const glowClasses = {
  primary: 'hover:shadow-[0_0_30px_rgba(139,92,246,0.4)]',
  secondary: 'hover:shadow-[0_0_30px_rgba(6,182,212,0.4)]',
  accent: 'hover:shadow-[0_0_30px_rgba(244,114,182,0.4)]',
  success: 'hover:shadow-[0_0_30px_rgba(34,197,94,0.4)]',
};

export function StatsCard({ icon, label, value, change, color }: StatsCardProps) {
  return (
    <div className={`glass rounded-2xl p-5 transition-all duration-300 cursor-pointer hover:scale-[1.02] ${glowClasses[color]}`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorClasses[color]} flex items-center justify-center text-2xl`}>
          {icon}
        </div>
        <span className="text-xs text-[var(--muted)] bg-[var(--card)] px-2 py-1 rounded-full">
          {change}
        </span>
      </div>
      <div>
        <p className="text-3xl font-bold">{value}</p>
        <p className="text-sm text-[var(--muted)]">{label}</p>
      </div>
    </div>
  );
}
