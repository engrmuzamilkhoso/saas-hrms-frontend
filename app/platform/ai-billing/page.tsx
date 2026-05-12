"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";

type LedgerRow = { id: number; operation_type: string; credits_delta: number; balance_after: number };

export default function AiBillingModulePage() {
  const [rows, setRows] = useState<LedgerRow[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const response = await apiRequest<{ data: { data: LedgerRow[] } }>("/ai-credits/ledger");
    setRows(unwrapData(response).data ?? []);
  }

  useEffect(() => {
    load().catch((e) => setMessage(e instanceof Error ? e.message : "Failed"));
  }, []);

  async function topup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await apiRequest("/ai-credits/top-up", {
      method: "POST",
      body: JSON.stringify({ credits: Number(form.get("credits")) }),
    });
    setMessage("Credits topped up.");
    load();
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <h1 className="text-3xl font-semibold">AI Credits & Billing</h1>
      <form onSubmit={topup} className="mt-6 flex max-w-md gap-3">
        <input name="credits" type="number" min={1} placeholder="Credits" className="flex-1 rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
        <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Top Up</button>
      </form>
      <div className="mt-6 space-y-2">
        {rows.map((r) => (
          <div key={r.id} className="rounded border border-slate-800 p-3 text-sm">
            {r.operation_type}: {r.credits_delta} (balance {r.balance_after})
          </div>
        ))}
      </div>
      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
