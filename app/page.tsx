import Link from "next/link";

const quickStats = [
  { label: "Active Employees", value: "1,284", delta: "+3.2%" },
  { label: "Present Today", value: "1,109", delta: "+1.1%" },
  { label: "Pending Leaves", value: "37", delta: "-8.4%" },
  { label: "Payroll This Month", value: "$482,300", delta: "+4.7%" },
];

const modules = [
  "Organization Setup",
  "People & Documents",
  "Attendance",
  "Leave & Holiday",
  "Payroll",
  "Recruitment ATS",
  "Onboarding/Exit",
  "Reports & Analytics",
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">
              HRMS SaaS Platform
            </p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight">
              Elegant, self-managed workforce operations
            </h1>
            <p className="mt-3 max-w-3xl text-slate-300">
              Multi-tenant HR control center covering onboarding, attendance,
              payroll, and recruitment with modular rollout and role-based
              governance.
            </p>
          </div>
          <Link href="/auth/register" className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-cyan-300">
            Create Organization
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {quickStats.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg shadow-cyan-950/20"
            >
              <p className="text-sm text-slate-400">{item.label}</p>
              <p className="mt-2 text-2xl font-semibold">{item.value}</p>
              <p className="mt-1 text-xs text-emerald-300">{item.delta}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-900/40 p-6">
          <h2 className="text-xl font-semibold">Platform Modules</h2>
          <p className="mt-1 text-sm text-slate-400">
            Designed for phased delivery with feature flags and tenant-level
            controls.
          </p>
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {modules.map((moduleName) => (
              <div
                key={moduleName}
                className="rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-slate-200"
              >
                {moduleName}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
