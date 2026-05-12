"use client";

import { FormEvent, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";
import { useToast } from "@/components/ToastProvider";

type AttendanceSummary = { wfh_days: number; late_days: number; half_days: number };

export default function AttendanceModulePage() {
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [message, setMessage] = useState("");
  const [isWfh, setIsWfh] = useState(false);
  const [clockingIn, setClockingIn] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [savingRule, setSavingRule] = useState(false);
  const { pushToast } = useToast();

  async function clockIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setClockingIn(true);
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("/attendance/clock-in", {
        method: "POST",
        body: JSON.stringify({
          employee_id: Number(form.get("employee_id")),
          method: "web_gps",
          is_wfh: form.get("is_wfh") === "on",
          latitude: form.get("latitude") ? Number(form.get("latitude")) : undefined,
          longitude: form.get("longitude") ? Number(form.get("longitude")) : undefined,
        }),
      });
      setMessage("Clock-in recorded.");
      pushToast("Clock-in recorded");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Clock-in failed.");
    } finally {
      setClockingIn(false);
    }
  }

  async function loadMonthlySummary() {
    setLoadingSummary(true);
    try {
      const month = new Date().toISOString().slice(0, 7);
      const response = await apiRequest<{ data: { summary: AttendanceSummary } }>(
          `/attendance/reports/monthly?month=${month}`
      );
      setSummary(unwrapData(response).summary);
      pushToast("Monthly summary loaded");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load summary.");
    } finally {
      setLoadingSummary(false);
    }
  }

  async function saveRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingRule(true);
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("/attendance-rules", {
        method: "POST",
        body: JSON.stringify({
          office_id: Number(form.get("office_id")),
          grace_minutes: Number(form.get("grace_minutes") || 0),
          min_hours_for_full_day: Number(form.get("min_hours_for_full_day") || 8),
          late_deduction_after_n_days: Number(form.get("late_deduction_after_n_days") || 0),
        }),
      });
      pushToast("Attendance policy saved");
    } finally {
      setSavingRule(false);
    }
  }

  return (
      <>
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=Geist+Mono:wght@300;400&family=DM+Sans:wght@300;400;500&display=swap');

        .att-root {
          font-family: 'DM Sans', sans-serif;
          min-height: 100vh;
          background: #070b12;
          color: #e2e8f0;
          padding: 3rem 1.5rem 6rem;
          position: relative;
          overflow: hidden;
        }

        /* Background layers */
        .att-root::before {
          content: '';
          position: fixed; inset: 0;
          background:
            radial-gradient(ellipse 55% 35% at 15% 8%,  rgba(34,211,238,.07) 0%, transparent 65%),
            radial-gradient(ellipse 40% 40% at 85% 85%, rgba(52,211,153,.05) 0%, transparent 60%);
          pointer-events: none; z-index: 0;
        }
        .att-grid {
          position: fixed; inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,.016) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.016) 1px, transparent 1px);
          background-size: 44px 44px;
          pointer-events: none; z-index: 0;
        }

        .att-inner {
          position: relative; z-index: 1;
          max-width: 900px; margin: 0 auto;
        }

        /* ── Page header ── */
        .att-eyebrow {
          display: inline-flex; align-items: center; gap: .45rem;
          font-size: .68rem; font-weight: 500; letter-spacing: .18em;
          text-transform: uppercase; color: #22d3ee;
          background: rgba(34,211,238,.08);
          border: 1px solid rgba(34,211,238,.22);
          border-radius: 999px; padding: .28rem .85rem;
          margin-bottom: 1.1rem;
          animation: aFadeDown .45s ease both;
        }
        .att-eyebrow::before {
          content: ''; width: 6px; height: 6px;
          border-radius: 50%; background: #22d3ee;
          box-shadow: 0 0 7px #22d3ee;
          animation: aPulseDot 2s ease-in-out infinite;
        }
        @keyframes aPulseDot {
          0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.45;transform:scale(.7)}
        }

        .att-title {
          font-family: 'Syne', sans-serif;
          font-size: clamp(1.8rem,3.5vw,2.6rem);
          font-weight: 800; letter-spacing: -.025em; line-height: 1.05;
          color: #f1f5f9;
          animation: aFadeDown .45s .08s ease both;
        }
        .att-title em {
          font-style: normal;
          background: linear-gradient(120deg,#22d3ee,#67e8f9);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* ── Section label ── */
        .section-label {
          font-family: 'Syne', sans-serif;
          font-size: .72rem; font-weight: 700; letter-spacing: .14em;
          text-transform: uppercase; color: #475569;
          margin-bottom: .85rem;
          display: flex; align-items: center; gap: .6rem;
        }
        .section-label::after {
          content: ''; flex: 1; height: 1px;
          background: linear-gradient(90deg,rgba(255,255,255,.06),transparent);
        }

        /* ── Panel ── */
        .panel {
          background: rgba(13,20,35,.85);
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 16px;
          padding: 1.6rem 1.75rem;
          position: relative; overflow: hidden;
          backdrop-filter: blur(10px);
          animation: aFadeUp .5s ease both;
        }
        .panel::before {
          content: ''; position: absolute;
          top: 0; left: 0; right: 0; height: 1.5px;
          background: var(--panel-accent, linear-gradient(90deg,#22d3ee,transparent));
        }
        .panel:nth-of-type(1) { animation-delay: .12s; }
        .panel:nth-of-type(2) { animation-delay: .2s; }
        .panel:nth-of-type(3) { animation-delay: .28s; }

        /* Two-column layout */
        .layout-cols {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.1rem;
          margin-top: 2.2rem;
        }
        @media (max-width: 660px) { .layout-cols { grid-template-columns: 1fr; } }

        .col-left  { display: flex; flex-direction: column; gap: 1.1rem; }
        .col-right { display: flex; flex-direction: column; gap: 1.1rem; }

        /* ── Inputs ── */
        .field {
          display: flex; flex-direction: column; gap: .4rem;
        }
        .field-label {
          font-size: .72rem; font-weight: 500; letter-spacing: .06em;
          color: #64748b; text-transform: uppercase;
        }
        .field input[type="text"],
        .field input[type="number"],
        .field input:not([type="checkbox"]) {
          width: 100%;
          background: rgba(255,255,255,.03);
          border: 1px solid rgba(255,255,255,.09);
          border-radius: 9px;
          padding: .6rem .85rem;
          font-family: 'DM Sans', sans-serif;
          font-size: .88rem; color: #e2e8f0;
          outline: none;
          transition: border-color .2s, box-shadow .2s;
          box-sizing: border-box;
        }
        .field input:focus {
          border-color: rgba(34,211,238,.45);
          box-shadow: 0 0 0 3px rgba(34,211,238,.08);
        }
        .field input::placeholder { color: #334155; }

        /* ── Toggle switch (WFH) ── */
        .toggle-row {
          display: flex; align-items: center; justify-content: space-between;
          background: rgba(255,255,255,.025);
          border: 1px solid rgba(255,255,255,.07);
          border-radius: 10px; padding: .7rem 1rem;
        }
        .toggle-row-text { font-size: .88rem; color: #94a3b8; }
        .toggle-row-text strong { display: block; font-size: .8rem; color: #64748b; font-weight: 400; }
        .switch { position: relative; width: 40px; height: 22px; flex-shrink: 0; }
        .switch input { opacity: 0; width: 0; height: 0; }
        .switch-track {
          position: absolute; inset: 0; cursor: pointer;
          background: rgba(255,255,255,.08);
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 999px;
          transition: background .25s, border-color .25s;
        }
        .switch-track::before {
          content: ''; position: absolute;
          width: 14px; height: 14px; border-radius: 50%;
          background: #475569; top: 3px; left: 3px;
          transition: transform .25s, background .25s;
          box-shadow: 0 1px 3px rgba(0,0,0,.4);
        }
        .switch input:checked + .switch-track {
          background: rgba(34,211,238,.18);
          border-color: rgba(34,211,238,.4);
        }
        .switch input:checked + .switch-track::before {
          transform: translateX(18px);
          background: #22d3ee;
          box-shadow: 0 0 8px rgba(34,211,238,.6);
        }

        /* GPS fields fade in when WFH on */
        .gps-fields {
          display: grid; grid-template-columns: 1fr 1fr; gap: .6rem;
          overflow: hidden;
          max-height: 0; opacity: 0;
          transition: max-height .35s ease, opacity .3s ease, margin .3s ease;
        }
        .gps-fields.visible { max-height: 120px; opacity: 1; }

        /* ── Buttons ── */
        .btn-primary {
          display: flex; align-items: center; justify-content: center; gap: .5rem;
          background: #22d3ee; color: #070b12;
          font-family: 'Syne', sans-serif; font-size: .88rem; font-weight: 700;
          letter-spacing: .04em;
          border: none; border-radius: 10px;
          padding: .75rem 1.4rem; cursor: pointer;
          transition: background .2s, box-shadow .2s, transform .15s;
          width: 100%;
        }
        .btn-primary:hover { background: #67e8f9; box-shadow: 0 0 20px rgba(34,211,238,.25); }
        .btn-primary:active { transform: scale(.98); }
        .btn-primary:disabled { opacity: .5; cursor: not-allowed; }

        .btn-ghost {
          display: flex; align-items: center; justify-content: center; gap: .5rem;
          background: transparent;
          border: 1px solid rgba(255,255,255,.1);
          border-radius: 10px; color: #94a3b8;
          font-family: 'DM Sans', sans-serif; font-size: .88rem; font-weight: 500;
          padding: .7rem 1.2rem; cursor: pointer;
          transition: border-color .2s, color .2s, background .2s;
          width: 100%;
        }
        .btn-ghost:hover { border-color: rgba(34,211,238,.35); color: #22d3ee; background: rgba(34,211,238,.04); }
        .btn-ghost:disabled { opacity: .5; cursor: not-allowed; }

        .btn-secondary {
          display: flex; align-items: center; justify-content: center; gap: .5rem;
          background: rgba(255,255,255,.04);
          border: 1px solid rgba(255,255,255,.09);
          border-radius: 10px; color: #94a3b8;
          font-family: 'DM Sans', sans-serif; font-size: .85rem; font-weight: 500;
          padding: .65rem 1.2rem; cursor: pointer;
          transition: border-color .2s, color .2s, background .2s;
          width: 100%;
        }
        .btn-secondary:hover { border-color: rgba(52,211,153,.35); color: #34d399; background: rgba(52,211,153,.04); }
        .btn-secondary:disabled { opacity: .5; cursor: not-allowed; }

        /* ── Summary stat cards ── */
        .summary-grid {
          display: grid; grid-template-columns: repeat(3,1fr); gap: .8rem;
          animation: aFadeUp .5s .32s ease both;
        }
        .stat-card {
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,.07);
          background: rgba(13,20,35,.9);
          padding: 1.1rem 1rem;
          display: flex; flex-direction: column; gap: .3rem;
          position: relative; overflow: hidden;
          transition: border-color .25s, transform .25s;
        }
        .stat-card:hover { border-color: rgba(255,255,255,.13); transform: translateY(-2px); }
        .stat-card::before {
          content: ''; position: absolute;
          top: 0; left: 0; right: 0; height: 1.5px;
          background: var(--sc-accent);
        }
        .stat-icon {
          font-size: 1.1rem; margin-bottom: .15rem;
        }
        .stat-value {
          font-family: 'Geist Mono', monospace;
          font-size: 1.9rem; font-weight: 300;
          color: #f1f5f9; line-height: 1;
        }
        .stat-label {
          font-size: .72rem; color: #475569;
          letter-spacing: .06em; text-transform: uppercase;
        }

        /* ── Toast / message ── */
        .att-message {
          margin-top: 1.1rem;
          font-size: .84rem; color: #22d3ee;
          display: flex; align-items: center; gap: .5rem;
          animation: aFadeDown .3s ease both;
        }
        .att-message::before {
          content: '◈'; font-size: .7rem;
        }

        /* ── Spinner ── */
        .spinner {
          width: 14px; height: 14px;
          border: 2px solid rgba(255,255,255,.15);
          border-top-color: currentColor;
          border-radius: 50%;
          animation: aSpin .7s linear infinite;
        }
        @keyframes aSpin { to { transform: rotate(360deg); } }

        /* ── Keyframes ── */
        @keyframes aFadeDown {
          from { opacity: 0; transform: translateY(-10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes aFadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

        <div className="att-root">
          <div className="att-grid" />

          <div className="att-inner">
            {/* Header */}
            <div className="att-eyebrow">Operations Module</div>
            <h1 className="att-title">
              Attendance &amp; <em>Time Tracking</em>
            </h1>

            <div className="layout-cols">
              {/* Left column */}
              <div className="col-left">

                {/* Clock-in panel */}
                <div className="panel" style={{ "--panel-accent": "linear-gradient(90deg,#22d3ee,transparent)" } as React.CSSProperties}>
                  <p className="section-label">Clock In</p>
                  <form onSubmit={clockIn} style={{ display: "flex", flexDirection: "column", gap: ".85rem" }}>
                    <div className="field">
                      <span className="field-label">Employee ID</span>
                      <input name="employee_id" type="number" placeholder="e.g. 1042" required />
                    </div>

                    <div className="toggle-row">
                      <div className="toggle-row-text">
                        Work From Home
                        <strong>Toggle if employee is remote</strong>
                      </div>
                      <label className="switch">
                        <input
                            name="is_wfh"
                            type="checkbox"
                            checked={isWfh}
                            onChange={(e) => setIsWfh(e.target.checked)}
                        />
                        <span className="switch-track" />
                      </label>
                    </div>

                    <div className={`gps-fields${isWfh ? " visible" : ""}`}>
                      <div className="field">
                        <span className="field-label">Latitude</span>
                        <input name="latitude" type="number" step="any" placeholder="24.8607" />
                      </div>
                      <div className="field">
                        <span className="field-label">Longitude</span>
                        <input name="longitude" type="number" step="any" placeholder="67.0011" />
                      </div>
                    </div>

                    <button type="submit" className="btn-primary" disabled={clockingIn}>
                      {clockingIn ? <span className="spinner" /> : "⏱"}
                      {clockingIn ? "Recording…" : "Clock In Now"}
                    </button>
                  </form>
                </div>

                {/* Monthly summary trigger */}
                <div className="panel" style={{ "--panel-accent": "linear-gradient(90deg,#34d399,transparent)" } as React.CSSProperties}>
                  <p className="section-label">Monthly Overview</p>
                  <p style={{ fontSize: ".84rem", color: "#64748b", marginBottom: "1rem", lineHeight: 1.6 }}>
                    Pull attendance stats for the current month including WFH usage, late arrivals, and half-days.
                  </p>
                  <button className="btn-ghost" onClick={loadMonthlySummary} disabled={loadingSummary}>
                    {loadingSummary ? <span className="spinner" /> : "📊"}
                    {loadingSummary ? "Loading…" : "Load Current Month"}
                  </button>
                </div>
              </div>

              {/* Right column */}
              <div className="col-right">
                {/* Policy panel */}
                <div className="panel" style={{ "--panel-accent": "linear-gradient(90deg,#fb923c,transparent)" } as React.CSSProperties}>
                  <p className="section-label">Office Policy</p>
                  <form onSubmit={saveRule} style={{ display: "flex", flexDirection: "column", gap: ".85rem" }}>
                    <div className="field">
                      <span className="field-label">Office ID</span>
                      <input name="office_id" type="number" placeholder="e.g. 3" required />
                    </div>
                    <div className="field">
                      <span className="field-label">Grace Period (minutes)</span>
                      <input name="grace_minutes" type="number" placeholder="e.g. 15" />
                    </div>
                    <div className="field">
                      <span className="field-label">Min Hours for Full Day</span>
                      <input name="min_hours_for_full_day" type="number" step="0.5" placeholder="e.g. 8" />
                    </div>
                    <div className="field">
                      <span className="field-label">Late Days Before Deduction</span>
                      <input name="late_deduction_after_n_days" type="number" placeholder="e.g. 3" />
                    </div>
                    <button type="submit" className="btn-secondary" disabled={savingRule}>
                      {savingRule ? <span className="spinner" /> : "💾"}
                      {savingRule ? "Saving…" : "Save Policy"}
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Summary stats */}
            {summary && (
                <>
                  <p className="section-label" style={{ marginTop: "2rem" }}>This Month's Summary</p>
                  <div className="summary-grid">
                    <div className="stat-card" style={{ "--sc-accent": "#22d3ee" } as React.CSSProperties}>
                      <span className="stat-icon">🏠</span>
                      <span className="stat-value">{summary.wfh_days}</span>
                      <span className="stat-label">WFH Days</span>
                    </div>
                    <div className="stat-card" style={{ "--sc-accent": "#fb923c" } as React.CSSProperties}>
                      <span className="stat-icon">⏰</span>
                      <span className="stat-value">{summary.late_days}</span>
                      <span className="stat-label">Late Days</span>
                    </div>
                    <div className="stat-card" style={{ "--sc-accent": "#a78bfa" } as React.CSSProperties}>
                      <span className="stat-icon">◑</span>
                      <span className="stat-value">{summary.half_days}</span>
                      <span className="stat-label">Half Days</span>
                    </div>
                  </div>
                </>
            )}

            {message && <p className="att-message">{message}</p>}
          </div>
        </div>
      </>
  );
}
