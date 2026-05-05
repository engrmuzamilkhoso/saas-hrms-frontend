"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";

type Task = { id: number; title: string; status: string };
type ExitFlow = { id: number; employee_id: number; status: string };

export default function OnboardingExitModulePage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [exits, setExits] = useState<ExitFlow[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const t = await apiRequest<{ data: { data: Task[] } }>("/onboarding-tasks");
    const e = await apiRequest<{ data: { data: ExitFlow[] } }>("/exit-workflows");
    setTasks(unwrapData(t).data ?? []);
    setExits(unwrapData(e).data ?? []);
  }

  useEffect(() => {
    load().catch((e) => setMessage(e instanceof Error ? e.message : "Failed"));
  }, []);

  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    await apiRequest("/onboarding-tasks", {
      method: "POST",
      body: JSON.stringify({
        employee_id: Number(f.get("employee_id")),
        title: f.get("title"),
        due_date: f.get("due_date"),
      }),
    });
    setMessage("Onboarding task created.");
    load();
  }

  async function startExit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    await apiRequest("/exit-workflows", {
      method: "POST",
      body: JSON.stringify({
        employee_id: Number(f.get("employee_id")),
        exit_type: f.get("exit_type"),
        last_working_date: f.get("last_working_date"),
      }),
    });
    setMessage("Exit workflow created.");
    load();
  }

  async function calcSettlement(id: number) {
    await apiRequest(`/exit-workflows/${id}/calculate-settlement`, { method: "POST" });
    setMessage(`Settlement calculated for workflow #${id}.`);
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <h1 className="text-3xl font-semibold">Onboarding & Exit</h1>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <form onSubmit={createTask} className="grid gap-3 rounded border border-slate-800 p-4">
          <h2 className="text-lg">Create Onboarding Task</h2>
          <input name="employee_id" placeholder="Employee ID" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="title" placeholder="Task title" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="due_date" type="date" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" />
          <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Create Task</button>
        </form>

        <form onSubmit={startExit} className="grid gap-3 rounded border border-slate-800 p-4">
          <h2 className="text-lg">Start Exit Workflow</h2>
          <input name="employee_id" placeholder="Employee ID" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="exit_type" placeholder="Exit type" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="last_working_date" type="date" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Create Exit</button>
        </form>
      </div>
      <div className="mt-8">
        <h2 className="text-lg">Onboarding Tasks</h2>
        <div className="mt-2 space-y-2">{tasks.map((t) => <div key={t.id} className="rounded border border-slate-800 p-3 text-sm">{t.title} - {t.status}</div>)}</div>
      </div>
      <div className="mt-8">
        <h2 className="text-lg">Exit Workflows</h2>
        <div className="mt-2 space-y-2">
          {exits.map((e) => (
            <div key={e.id} className="rounded border border-slate-800 p-3 text-sm">
              #{e.id} Employee {e.employee_id} - {e.status}
              <button onClick={() => calcSettlement(e.id)} className="ml-3 rounded border border-slate-700 px-2 py-1 text-xs">Calculate Settlement</button>
            </div>
          ))}
        </div>
      </div>
      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
