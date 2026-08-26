import { Activity, BarChart3 } from "lucide-react";

function valueOrDash(value) {
  return value === null || value === undefined || value === "" ? "-" : value;
}

export function Message({ value }) {
  if (!value) return null;
  return (
    <p
      className={`rounded-xl px-3 py-2 text-sm font-bold ${
        value.type === "success"
          ? "bg-green/10 text-green-dark"
          : "bg-red/10 text-red"
      }`}
    >
      {value.text}
    </p>
  );
}

export function Panel({ title, description, icon: Icon = Activity, children, className = "" }) {
  return (
    <section className={`profile-panel rounded-3xl border border-slate-200/70 bg-white p-5 shadow-[0_8px_24px_rgba(30,41,59,0.05)] sm:p-7 ${className}`}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-ink">{title}</h3>
          {description && <p className="text-sm font-semibold text-ink-soft">{description}</p>}
        </div>
        <Icon className="text-sky" size={24} />
      </div>
      {children}
    </section>
  );
}

export function StatCard({ icon: Icon = BarChart3, label, value, detail, accent = "bg-sky/10 text-sky" }) {
  return (
    <div className="profile-stat rounded-2xl border border-slate-200/70 bg-white p-5 shadow-[0_6px_18px_rgba(30,41,59,0.04)] transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wide text-ink-faint">{label}</p>
          <div className="mt-2 text-3xl font-black text-ink">{valueOrDash(value)}</div>
        </div>
        <div className={`rounded-2xl p-3 ${accent}`}>
          <Icon size={22} strokeWidth={2.6} />
        </div>
      </div>
      {detail && <p className="mt-3 text-sm font-semibold text-ink-soft">{detail}</p>}
    </div>
  );
}

export function StatGrid({ stats, loading }) {
  return (
    <section className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
      {stats.map((stat) => (
        <StatCard
          key={stat.label}
          {...stat}
          value={loading ? "..." : stat.value}
        />
      ))}
    </section>
  );
}

export function ProgressBar({ value }) {
  const percent = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <div className="h-2 rounded-full bg-slate-100">
      <div className="h-full rounded-full bg-gradient-to-r from-sky to-violet" style={{ width: `${percent}%` }} />
    </div>
  );
}
