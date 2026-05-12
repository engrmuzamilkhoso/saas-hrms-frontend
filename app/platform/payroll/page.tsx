"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";
import { useToast } from "@/components/ToastProvider";

type Run = { id: number; period_start: string; period_end: string; status: string; total_net: number };

export default function PayrollModulePage() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [message, setMessage] = useState("");
  const { pushToast } = useToast();

  async function loadRuns() {
    try {
      const response = await apiRequest<{ data: { data: Run[] } }>("/payroll-runs");
      setRuns(unwrapData(response).data ?? []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load payroll runs.");
    }
  }

  useEffect(() => {
    loadRuns();
  }, []);

  async function createRun(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("/payroll-runs", {
        method: "POST",
        body: JSON.stringify({
          period_start: form.get("period_start"),
          period_end: form.get("period_end"),
        }),
      });
      setMessage("Payroll run created.");
      pushToast("Payroll run created");
      loadRuns();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Creation failed.");
    }
  }

  async function runAction(id: number, action: "calculate" | "lock" | "approve") {
    try {
      await apiRequest(`/payroll-runs/${id}/${action}`, { method: "POST" });
      setMessage(`Payroll ${action} completed.`);
      pushToast(`Payroll ${action} completed`);
      loadRuns();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : `Failed to ${action}.`);
    }
  }

  function downloadBankExport(id: number) {
    const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1";
    const token = window.localStorage.getItem("hrms_token") ?? "";
    fetch(`${base}/payroll-runs/${id}/bank-export`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => r.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `bank-export-${id}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      })
      .catch(() => setMessage("Bank export failed."));
    pushToast("Bank export started");
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <h1 className="text-3xl font-semibold">Payroll Engine</h1>
      <form onSubmit={createRun} className="mt-6 grid max-w-xl gap-3">
        <input name="period_start" type="date" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
        <input name="period_end" type="date" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
        <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Create Payroll Run</button>
      </form>
      <div className="mt-8 space-y-3">
        {runs.map((run) => (
          <div key={run.id} className="rounded border border-slate-800 p-3">
            <div className="text-sm">
              #{run.id} {run.period_start} to {run.period_end} - {run.status} - Net {run.total_net}
            </div>
            <div className="mt-2 flex gap-2">
              <button onClick={() => runAction(run.id, "calculate")} className="rounded border border-slate-700 px-3 py-1 text-xs">Calculate</button>
              <button onClick={() => runAction(run.id, "lock")} className="rounded border border-slate-700 px-3 py-1 text-xs">Lock</button>
              <button onClick={() => runAction(run.id, "approve")} className="rounded border border-slate-700 px-3 py-1 text-xs">Approve</button>
              <button onClick={() => downloadBankExport(run.id)} className="rounded border border-slate-700 px-3 py-1 text-xs">Bank Export</button>
            </div>
          </div>
        ))}
      </div>
      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
