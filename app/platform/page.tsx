"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";

const allGroups = [
  {
    title: "Foundation",
    accent: "#22d3ee",
    icon: "⬡",
    routes: [
      ["/auth/register", "Organization Registration", "🏢"],
      ["/modules", "Module Control Center", "⚙️"],
      ["/employees", "Employees", "👥"],
    ],
  },
  {
    title: "Operations",
    accent: "#34d399",
    icon: "◈",
    routes: [
      ["/platform/attendance", "Attendance", "🕐"],
      ["/platform/leave", "Leave Management", "🌿"],
      ["/platform/payroll", "Payroll", "💳"],
      ["/platform/holidays-shifts", "Holidays & Shifts", "📅"],
    ],
  },
  {
    title: "Talent & Lifecycle",
    accent: "#a78bfa",
    icon: "◇",
    routes: [
      ["/platform/recruitment", "Recruitment & ATS", "🎯"],
      ["/platform/onboarding-exit", "Onboarding & Exit", "🚀"],
      ["/platform/performance", "Performance", "📈"],
      ["/platform/assets", "Assets", "🗂️"],
    ],
  },
  {
    title: "Insights & Platform",
    accent: "#fb923c",
    icon: "◉",
    routes: [
      ["/platform/reports", "Reports & Analytics", "📊"],
      ["/platform/notifications", "Notifications", "🔔"],
      ["/platform/ai-billing", "AI Credits & Billing", "✦"],
      ["/platform/admin", "Super Admin", "🛡️"],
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
      <>
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

        .platform-root {
          font-family: 'DM Sans', sans-serif;
          min-height: 100vh;
          background: #080c14;
          color: #e2e8f0;
          padding: 3rem 1.5rem 5rem;
          position: relative;
          overflow: hidden;
        }

        .platform-root::before {
          content: '';
          position: fixed;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 40% at 20% 10%, rgba(34,211,238,0.06) 0%, transparent 60%),
            radial-gradient(ellipse 50% 50% at 80% 80%, rgba(167,139,250,0.05) 0%, transparent 60%);
          pointer-events: none;
          z-index: 0;
        }

        .grid-bg {
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.018) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
          z-index: 0;
        }

        .platform-inner {
          position: relative;
          z-index: 1;
          max-width: 1100px;
          margin: 0 auto;
        }

        /* ── Header ── */
        .header-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.7rem;
          font-weight: 500;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #22d3ee;
          background: rgba(34,211,238,0.08);
          border: 1px solid rgba(34,211,238,0.2);
          border-radius: 999px;
          padding: 0.3rem 0.9rem;
          margin-bottom: 1.25rem;
          animation: fadeSlideDown 0.5s ease both;
        }

        .header-eyebrow::before {
          content: '';
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #22d3ee;
          box-shadow: 0 0 8px #22d3ee;
          animation: pulse-dot 2s ease-in-out infinite;
        }

        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.75); }
        }

        .header-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(2rem, 4vw, 3rem);
          font-weight: 800;
          line-height: 1.05;
          letter-spacing: -0.02em;
          color: #f1f5f9;
          animation: fadeSlideDown 0.5s 0.1s ease both;
        }

        .header-title span {
          background: linear-gradient(135deg, #22d3ee, #6ee7f7);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .header-sub {
          margin-top: 0.75rem;
          color: #64748b;
          font-size: 0.95rem;
          font-weight: 300;
          max-width: 480px;
          line-height: 1.65;
          animation: fadeSlideDown 0.5s 0.2s ease both;
        }

        /* ── Grid ── */
        .cards-grid {
          display: grid;
          gap: 1.25rem;
          margin-top: 2.5rem;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        }

        /* ── Card ── */
        .group-card {
          border-radius: 16px;
          background: rgba(15, 23, 36, 0.85);
          border: 1px solid rgba(255,255,255,0.06);
          padding: 1.5rem;
          position: relative;
          overflow: hidden;
          backdrop-filter: blur(8px);
          transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s;
          animation: fadeSlideUp 0.5s ease both;
        }

        .group-card:nth-child(1) { animation-delay: 0.15s; }
        .group-card:nth-child(2) { animation-delay: 0.22s; }
        .group-card:nth-child(3) { animation-delay: 0.29s; }
        .group-card:nth-child(4) { animation-delay: 0.36s; }

        .group-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: var(--accent);
          opacity: 0.7;
          transition: opacity 0.3s;
        }

        .group-card::after {
          content: '';
          position: absolute;
          top: -60px; right: -40px;
          width: 140px; height: 140px;
          border-radius: 50%;
          background: var(--accent);
          opacity: 0.03;
          transition: opacity 0.3s, transform 0.3s;
        }

        .group-card:hover {
          border-color: rgba(255,255,255,0.12);
          transform: translateY(-2px);
          box-shadow: 0 16px 40px -12px rgba(0,0,0,0.5);
        }

        .group-card:hover::before { opacity: 1; }
        .group-card:hover::after { opacity: 0.07; transform: scale(1.1); }

        /* ── Card Header ── */
        .card-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.1rem;
        }

        .card-icon {
          width: 34px; height: 34px;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          color: var(--accent);
          flex-shrink: 0;
          font-style: normal;
        }

        .card-title {
          font-family: 'Syne', sans-serif;
          font-size: 0.95rem;
          font-weight: 700;
          letter-spacing: 0.01em;
          color: #cbd5e1;
        }

        .card-count {
          margin-left: auto;
          font-size: 0.68rem;
          color: var(--accent);
          background: rgba(255,255,255,0.04);
          border: 1px solid currentColor;
          border-radius: 999px;
          padding: 0.15rem 0.55rem;
          opacity: 0.8;
        }

        /* ── Route Links ── */
        .routes-list {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .route-link {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0.6rem 0.75rem;
          border-radius: 9px;
          border: 1px solid rgba(255,255,255,0.05);
          background: rgba(255,255,255,0.02);
          font-size: 0.84rem;
          color: #94a3b8;
          text-decoration: none;
          transition: all 0.2s;
          position: relative;
          overflow: hidden;
        }

        .route-link::before {
          content: '';
          position: absolute;
          left: 0; top: 0; bottom: 0;
          width: 0;
          background: var(--accent);
          opacity: 0.06;
          transition: width 0.25s;
        }

        .route-link:hover {
          border-color: rgba(255,255,255,0.1);
          color: #e2e8f0;
          background: rgba(255,255,255,0.04);
          transform: translateX(3px);
        }

        .route-link:hover::before { width: 100%; }

        .route-emoji {
          font-size: 0.95rem;
          line-height: 1;
          flex-shrink: 0;
          filter: grayscale(0.3);
        }

        .route-label {
          flex: 1;
          font-weight: 400;
        }

        .route-arrow {
          color: var(--accent);
          opacity: 0;
          font-size: 0.75rem;
          transition: opacity 0.2s, transform 0.2s;
          transform: translateX(-4px);
        }

        .route-link:hover .route-arrow {
          opacity: 0.7;
          transform: translateX(0);
        }

        /* ── Divider ── */
        .card-divider {
          height: 1px;
          background: linear-gradient(90deg, rgba(255,255,255,0.06), transparent);
          margin-bottom: 1rem;
        }

        /* ── Keyframes ── */
        @keyframes fadeSlideDown {
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

        <div className="platform-root">
          <div className="grid-bg" />

          <div className="platform-inner">
            {/* Header */}
            <div>
              <div className="header-eyebrow">HRMS Workspace</div>
              <h1 className="header-title">
                Platform <span>Control Center</span>
              </h1>
              <p className="header-sub">
                All modules scaffolded and linked for progressive implementation.
                Navigate to any section to get started.
              </p>
            </div>

            {/* Cards */}
            <div className="cards-grid">
              {allGroups.map((group) => {
                const visibleRoutes = group.routes.filter(
                    ([href]) => href !== "/platform/admin" || isSuperAdmin
                );

                return (
                    <section
                        key={group.title}
                        className="group-card"
                        style={{ "--accent": group.accent } as React.CSSProperties}
                    >
                      <div className="card-header">
                        <i className="card-icon">{group.icon}</i>
                        <span className="card-title">{group.title}</span>
                        <span className="card-count">{visibleRoutes.length}</span>
                      </div>

                      <div className="card-divider" />

                      <nav className="routes-list">
                        {visibleRoutes.map(([href, label, emoji]) => (
                            <Link key={href} href={href} className="route-link">
                              <span className="route-emoji">{emoji}</span>
                              <span className="route-label">{label}</span>
                              <span className="route-arrow">→</span>
                            </Link>
                        ))}
                      </nav>
                    </section>
                );
              })}
            </div>
          </div>
        </div>
      </>
  );
}
