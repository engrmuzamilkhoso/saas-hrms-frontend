"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";

type Asset = { id: number; asset_code: string; name: string; condition_status: string };

export default function AssetsModulePage() {
  const [rows, setRows] = useState<Asset[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const r = await apiRequest<{ data: { data: Asset[] } }>("/assets");
    setRows(unwrapData(r).data ?? []);
  }

  useEffect(() => {
    load().catch((e) => setMessage(e instanceof Error ? e.message : "Failed"));
  }, []);

  async function createAsset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    await apiRequest("/assets", {
      method: "POST",
      body: JSON.stringify({
        asset_code: f.get("asset_code"),
        category: f.get("category"),
        name: f.get("name"),
        condition_status: f.get("condition_status"),
      }),
    });
    setMessage("Asset created.");
    load();
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <h1 className="text-3xl font-semibold">Asset Management</h1>
      <form onSubmit={createAsset} className="mt-6 grid max-w-xl gap-3">
        <input name="asset_code" placeholder="Asset code" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
        <input name="category" placeholder="Category" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
        <input name="name" placeholder="Asset name" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
        <input name="condition_status" defaultValue="good" placeholder="Condition" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" />
        <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Create Asset</button>
      </form>
      <div className="mt-8 space-y-2">
        {rows.map((a) => <div key={a.id} className="rounded border border-slate-800 p-3 text-sm">{a.asset_code} - {a.name} ({a.condition_status})</div>)}
      </div>
      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
