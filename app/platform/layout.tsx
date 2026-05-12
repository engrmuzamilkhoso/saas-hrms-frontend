"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { apiRequest, getAuthToken, unwrapData } from "@/lib/api";

export default function PlatformLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [allowed, setAllowed] = useState(false);
  const [roles, setRoles] = useState<string[]>([]);

  useEffect(() => {
    async function check() {
      const token = getAuthToken();
      if (!token) {
        router.replace("/auth/login");
        return;
      }

      const resp = await apiRequest<{ data: { roles: string[] } }>("/auth/me");
      const roles = unwrapData(resp).roles ?? [];
      setRoles(roles);

      const restricted: Record<string, string[]> = {
        "/platform/admin": ["Super Admin"],
      };

      const required = Object.entries(restricted).find(([prefix]) => pathname.startsWith(prefix))?.[1];
      if (required && !roles.some((r) => required.includes(r))) {
        router.replace("/platform");
        return;
      }

      setAllowed(true);
    }
    check().catch(() => router.replace("/auth/login"));
  }, [pathname, router]);

  if (!allowed) {
    return <main className="min-h-screen bg-slate-950 text-slate-100 p-8">Checking access...</main>;
  }

  const items = [
    ["/platform", "Overview"],
    ["/platform/attendance", "Attendance"],
    ["/platform/leave", "Leave"],
    ["/platform/payroll", "Payroll"],
    ["/platform/recruitment", "Recruitment"],
    ["/platform/performance", "Performance"],
    ["/platform/onboarding-exit", "Onboarding & Exit"],
    ["/platform/assets", "Assets"],
    ["/platform/reports", "Reports"],
    ["/platform/notifications", "Notifications"],
    ["/platform/ai-billing", "AI & Billing"],
    ["/platform/admin", "Super Admin"],
  ].filter(([href]) => href !== "/platform/admin" || roles.includes("Super Admin"));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-[1400px]">
        <aside className="sticky top-0 h-screen w-64 border-r border-slate-800 bg-slate-900/60 p-4">
          <h1 className="text-lg font-semibold">HRMS</h1>
          <nav className="mt-4 space-y-1">
            {items.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className={`block rounded px-3 py-2 text-sm ${pathname === href ? "bg-cyan-500/20 text-cyan-300" : "text-slate-300 hover:bg-slate-800"}`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="min-h-screen flex-1 p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
