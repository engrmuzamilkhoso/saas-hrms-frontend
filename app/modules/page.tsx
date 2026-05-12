const sections = [
  {
    title: "Foundation",
    items: ["Multi-Tenancy", "Auth & RBAC", "Audit Logs", "Feature Flags"],
  },
  {
    title: "Core HR",
    items: [
      "Organization Setup",
      "Offices/Departments/Teams",
      "Employee Profiles",
      "Document Expiry",
    ],
  },
  {
    title: "Operations",
    items: ["Attendance", "Leave", "Holiday", "Shift & Overtime", "Payroll"],
  },
  {
    title: "Talent",
    items: ["Recruitment", "ATS Pipeline", "Interviewing", "Onboarding/Exit"],
  },
  {
    title: "Insights",
    items: ["Dashboards", "Reports", "Billing", "AI Credits", "Anomaly Alerts"],
  },
];

export default function ModulesPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-semibold">HRMS Module Control Center</h1>
        <p className="mt-2 text-slate-400">
          Complete blueprint mapped into phased product modules.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {sections.map((section) => (
            <section
              key={section.title}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
            >
              <h2 className="text-lg font-semibold">{section.title}</h2>
              <ul className="mt-4 space-y-2 text-sm text-slate-300">
                {section.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
