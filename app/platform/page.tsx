"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";

const allGroups = [
  {
    title: "Foundation",
    routes: [
      ["/auth/register", "Organization Registration"],
      ["/modules", "Module Control Center"],
      ["/employees", "Employees"],
    ],
  },
  {
    title: "Operations",
    routes: [
      ["/platform/attendance", "Attendance"],
      ["/platform/leave", "Leave Management"],
      ["/platform/payroll", "Payroll"],
      ["/platform/holidays-shifts", "Holidays & Shifts"],
    ],
  },
  {
    title: "Talent & Lifecycle",
    routes: [
      ["/platform/recruitment", "Recruitment & ATS"],
      ["/platform/onboarding-exit", "Onboarding & Exit"],
      ["/platform/performance", "Performance"],
      ["/platform/assets", "Assets"],
    ],
  },
  {
    title: "Insights & Platform",
    routes: [
      ["/platform/reports", "Reports & Analytics"],
      ["/platform/notifications", "Notifications"],
      ["/platform/ai-billing", "AI Credits & Billing"],
      ["/platform/admin", "Super Admin"],
    ],
  },
];

export default function PlatformPage() {
  const [roles, setRoles] = useState<string[]>([]);

  useEffect(() => {
    apiRequest("/auth/me")
      .then((r) => setRoles((unwrapData(r as any).roles ?? []) as string[]))
      .catch(() => setRoles([]));
  }, []);

  const isSuperAdmin = roles.includes("Super Admin");

  return (
    <main className="text-slate-100">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-semibold">HRMS Platform Workspace</h1>
        <p className="mt-2 text-slate-400">
          Full blueprint modules are scaffolded and linked for progressive implementation.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {(allGroups).map((group) => (
            <section key={group.title} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
              <h2 className="text-lg font-semibold">{group.title}</h2>
              <div className="mt-4 grid gap-2">
                {group.routes
                  .filter(([href]) => href !== "/platform/admin" || isSuperAdmin)
                  .map(([href, label]) => (
                  <Link
                    key={href}
                    href={href}
                    className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm hover:border-cyan-500"
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
