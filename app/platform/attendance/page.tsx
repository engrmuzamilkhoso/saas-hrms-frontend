"use client";

import { FormEvent, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";
import { useToast } from "@/components/ToastProvider";

type AttendanceSummary = { wfh_days: number; late_days: number; half_days: number };

export default function AttendanceModulePage() {
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [message, setMessage] = useState("");
  const { pushToast } = useToast();

  async function clockIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
    }
  }

  async function loadMonthlySummary() {
    try {
      const month = new Date().toISOString().slice(0, 7);
      const response = await apiRequest<{ data: { summary: AttendanceSummary } }>(
        `/attendance/reports/monthly?month=${month}`
      );
      setSummary(unwrapData(response).summary);
      pushToast("Monthly summary loaded");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load summary.");
    }
  }

  async function saveRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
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
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <h1 className="text-3xl font-semibold">Attendance & Time Tracking</h1>
      <form onSubmit={clockIn} className="mt-6 grid max-w-xl gap-3">
        <input name="employee_id" placeholder="Employee ID" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
        <label className="flex items-center gap-2 text-sm"><input name="is_wfh" type="checkbox" /> Work From Home</label>
        <input name="latitude" placeholder="Latitude (optional for WFH)" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" />
        <input name="longitude" placeholder="Longitude (optional for WFH)" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" />
        <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Clock In</button>
      </form>
      <button onClick={loadMonthlySummary} className="mt-6 rounded border border-slate-700 px-4 py-2">Load Current Month Summary</button>
      <form onSubmit={saveRule} className="mt-6 grid max-w-xl gap-3 rounded border border-slate-800 p-4">
        <h2 className="font-semibold">Office Attendance Rule (Self Managed)</h2>
        <input name="office_id" placeholder="Office ID" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
        <input name="grace_minutes" type="number" placeholder="Grace minutes" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" />
        <input name="min_hours_for_full_day" type="number" step="0.5" placeholder="Min hours for full day" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" />
        <input name="late_deduction_after_n_days" type="number" placeholder="After N late days deduct 1 day" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" />
        <button className="rounded border border-slate-700 px-3 py-2 text-sm">Save Rule</button>
      </form>
      {summary && (
        <div className="mt-4 grid max-w-xl grid-cols-3 gap-3 text-sm">
          <div className="rounded border border-slate-800 p-3">WFH: {summary.wfh_days}</div>
          <div className="rounded border border-slate-800 p-3">Late: {summary.late_days}</div>
          <div className="rounded border border-slate-800 p-3">Half-day: {summary.half_days}</div>
        </div>
      )}
      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
