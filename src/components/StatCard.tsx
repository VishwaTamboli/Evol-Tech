interface StatCardProps {
  label: string;
  value: number;
  hint: string;
  tone?: 'default' | 'danger';
}

export default function StatCard({ label, value, hint, tone = 'default' }: StatCardProps) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <p className="text-sm font-medium break-words text-slate-500">{label}</p>
      <p
        className={`mt-1 text-2xl font-semibold tabular-nums sm:text-3xl ${
          tone === 'danger' ? 'text-red-600' : 'text-slate-900'
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
    </div>
  );
}
