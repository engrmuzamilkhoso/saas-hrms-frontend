"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";

type LeaveType = { id: number; name: string };
type LeaveRequestRow = { id: number; employee_id: number; status: string; requested_days: number };

export default function LeaveModulePage() {
  const [types, setTypes] = useState<LeaveType[]>([]);
  const [rows, setRows] = useState<LeaveRequestRow[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const t = await apiRequest<{ data: { data: LeaveType[] } }>("/leave-types");
      const r = await apiRequest<{ data: { data: LeaveRequestRow[] } }>("/leave-requests");
      setTypes(unwrapData(t).data ?? []);
      setRows(unwrapData(r).data ?? []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load leave data.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submitLeave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("/leave-requests", {
        method: "POST",
        body: JSON.stringify({
          employee_id: Number(form.get("employee_id")),
          leave_type_id: Number(form.get("leave_type_id")),
          from_date: form.get("from_date"),
          to_date: form.get("to_date"),
          duration_type: form.get("duration_type"),
          reason: form.get("reason"),
        }),
      });
      setMessage("Leave request submitted.");
      load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Submission failed.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <h1 className="text-3xl font-semibold">Leave Management</h1>
      <form onSubmit={submitLeave} className="mt-6 grid max-w-2xl gap-3">
        <input name="employee_id" placeholder="Employee ID" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
        <select name="leave_type_id" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required>
          <option value="">Select leave type</option>
          {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <div className="grid grid-cols-2 gap-3">
          <input name="from_date" type="date" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="to_date" type="date" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
        </div>
        <select name="duration_type" className="rounded border border-slate-700 bg-slate-900 px-3 py-2">
          <option value="full_day">Full day</option>
          <option value="half_day">Half day</option>
        </select>
        <textarea name="reason" placeholder="Reason" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" />
        <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Submit Leave</button>
      </form>
      <div className="mt-8">
        <h2 className="text-xl">Requests</h2>
        <div className="mt-3 space-y-2">
          {rows.map((r) => (
            <div key={r.id} className="rounded border border-slate-800 p-3 text-sm">
              #{r.id} Employee {r.employee_id} - {r.status} ({r.requested_days} days)
            </div>
          ))}
        </div>
      </div>
      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
