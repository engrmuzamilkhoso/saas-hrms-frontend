"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";

type Shift = { id: number; name: string; overtime_multiplier?: number | null };

export default function HolidaysShiftsModulePage() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const response = await apiRequest<{ data: { data: Shift[] } }>("/shifts");
    setShifts(unwrapData(response).data ?? []);
  }

  useEffect(() => {
    load().catch((e) => setMessage(e instanceof Error ? e.message : "Failed"));
  }, []);

  async function createShift(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await apiRequest("/shifts", {
      method: "POST",
      body: JSON.stringify({
        name: form.get("name"),
        start_time: form.get("start_time"),
        end_time: form.get("end_time"),
        overtime_multiplier: Number(form.get("overtime_multiplier") || 1.5),
      }),
    });
    setMessage("Shift created.");
    load();
  }

  async function requestSwap(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await apiRequest("/shift-swaps", {
      method: "POST",
      body: JSON.stringify({
        from_employee_id: Number(form.get("from_employee_id")),
        to_employee_id: Number(form.get("to_employee_id")),
        swap_date: form.get("swap_date"),
      }),
    });
    setMessage("Shift swap requested.");
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <h1 className="text-3xl font-semibold">Holiday, Shift & Overtime</h1>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <form onSubmit={createShift} className="grid gap-3 rounded border border-slate-800 p-4">
          <h2 className="text-lg">Create Shift</h2>
          <input name="name" placeholder="Shift name" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="start_time" type="time" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="end_time" type="time" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="overtime_multiplier" type="number" step="0.1" defaultValue={1.5} className="rounded border border-slate-700 bg-slate-900 px-3 py-2" />
          <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Save Shift</button>
        </form>
        <form onSubmit={requestSwap} className="grid gap-3 rounded border border-slate-800 p-4">
          <h2 className="text-lg">Request Shift Swap</h2>
          <input name="from_employee_id" placeholder="From employee ID" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="to_employee_id" placeholder="To employee ID" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="swap_date" type="date" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Request Swap</button>
        </form>
      </div>
      <div className="mt-8 space-y-2">
        {shifts.map((s) => <div key={s.id} className="rounded border border-slate-800 p-3 text-sm">{s.name} OT x{s.overtime_multiplier ?? "-"}</div>)}
      </div>
      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
