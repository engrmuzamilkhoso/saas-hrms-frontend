"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";
import { useToast } from "@/components/ToastProvider";

export default function SuperAdminModulePage() {
  const [orgs, setOrgs] = useState<any[]>([]);
  const [billing, setBilling] = useState<any[]>([]);
  const [health, setHealth] = useState<any>(null);
  const [message, setMessage] = useState("");
  const { pushToast } = useToast();

  async function load() {
    try {
      const o = await apiRequest("/platform/organizations");
      const b = await apiRequest("/platform/billing/records");
      const h = await apiRequest("/platform/health/overview");
      setOrgs(unwrapData(o as any).data ?? []);
      setBilling(unwrapData(b as any).data ?? []);
      setHealth(unwrapData(h as any));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load admin data.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function generateBilling(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await apiRequest(`/platform/billing/generate/${form.get("period")}`, { method: "POST" });
    setMessage("Billing generation triggered.");
    pushToast("Billing generation triggered");
    load();
  }

  async function saveOrgModes(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await apiRequest("/organizations/me", {
      method: "PATCH",
      body: JSON.stringify({
        hr_mode: form.get("hr_mode"),
        exit_clearance_mode: form.get("exit_clearance_mode"),
      }),
    });
    setMessage("Organization modes updated.");
    pushToast("Modes updated");
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <h1 className="text-3xl font-semibold">Super Admin Dashboard</h1>
      <form onSubmit={generateBilling} className="mt-4 flex max-w-md gap-3">
        <input name="period" placeholder="YYYY-MM" className="flex-1 rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
        <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Generate Bills</button>
      </form>
      <form onSubmit={saveOrgModes} className="mt-4 grid max-w-md gap-2 rounded border border-slate-800 p-3">
        <select name="hr_mode" className="rounded border border-slate-700 bg-slate-900 px-3 py-2">
          <option value="global">Global HR Mode</option>
          <option value="per_office">Per-Office HR Mode</option>
        </select>
        <select name="exit_clearance_mode" className="rounded border border-slate-700 bg-slate-900 px-3 py-2">
          <option value="strict">Strict Clearance</option>
          <option value="force_allowed">Force Finalize Allowed</option>
        </select>
        <button className="rounded border border-slate-700 px-3 py-2 text-sm">Save Modes</button>
      </form>
      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <section className="rounded border border-slate-800 p-4">
          <h2 className="font-semibold">Organizations</h2>
          <p className="mt-2 text-sm text-slate-300">Count: {orgs.length}</p>
        </section>
        <section className="rounded border border-slate-800 p-4">
          <h2 className="font-semibold">Billing Records</h2>
          <p className="mt-2 text-sm text-slate-300">Count: {billing.length}</p>
        </section>
        <section className="rounded border border-slate-800 p-4">
          <h2 className="font-semibold">Health</h2>
          <pre className="mt-2 text-xs text-slate-300">{JSON.stringify(health, null, 2)}</pre>
        </section>
      </div>
      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
