"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";

type Cycle = { id: number; name: string; cycle_type: string };
type Goal = { id: number; title: string; status: string };

export default function PerformanceModulePage() {
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const c = await apiRequest<{ data: { data: Cycle[] } }>("/performance-cycles");
    const g = await apiRequest<{ data: { data: Goal[] } }>("/goals");
    setCycles(unwrapData(c).data ?? []);
    setGoals(unwrapData(g).data ?? []);
  }

  useEffect(() => {
    load().catch((e) => setMessage(e instanceof Error ? e.message : "Failed"));
  }, []);

  async function createCycle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    await apiRequest("/performance-cycles", {
      method: "POST",
      body: JSON.stringify({
        name: f.get("name"),
        cycle_type: f.get("cycle_type"),
        start_date: f.get("start_date"),
        end_date: f.get("end_date"),
      }),
    });
    setMessage("Cycle created.");
    load();
  }

  async function createGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    await apiRequest("/goals", {
      method: "POST",
      body: JSON.stringify({
        employee_id: Number(f.get("employee_id")),
        performance_cycle_id: Number(f.get("performance_cycle_id")),
        title: f.get("title"),
        weightage: Number(f.get("weightage")),
      }),
    });
    setMessage("Goal created.");
    load();
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <h1 className="text-3xl font-semibold">Performance Management</h1>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <form onSubmit={createCycle} className="grid gap-3 rounded border border-slate-800 p-4">
          <h2 className="text-lg">Create Review Cycle</h2>
          <input name="name" placeholder="Cycle name" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <select name="cycle_type" className="rounded border border-slate-700 bg-slate-900 px-3 py-2">
            <option value="annual">Annual</option>
            <option value="semi_annual">Semi-Annual</option>
            <option value="quarterly">Quarterly</option>
            <option value="custom">Custom</option>
          </select>
          <input name="start_date" type="date" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="end_date" type="date" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Create Cycle</button>
        </form>
        <form onSubmit={createGoal} className="grid gap-3 rounded border border-slate-800 p-4">
          <h2 className="text-lg">Create Goal</h2>
          <input name="employee_id" placeholder="Employee ID" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <select name="performance_cycle_id" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required>
            <option value="">Select cycle</option>
            {cycles.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input name="title" placeholder="Goal title" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="weightage" type="number" min={0} max={100} defaultValue={20} className="rounded border border-slate-700 bg-slate-900 px-3 py-2" />
          <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Create Goal</button>
        </form>
      </div>
      <div className="mt-8 space-y-2">
        {goals.map((g) => <div key={g.id} className="rounded border border-slate-800 p-3 text-sm">{g.title} - {g.status}</div>)}
      </div>
      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
