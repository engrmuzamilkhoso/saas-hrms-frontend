"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";

type Notif = { id: number; title: string; body: string; status: string };

export default function NotificationsModulePage() {
  const [rows, setRows] = useState<Notif[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const response = await apiRequest<{ data: { data: Notif[] } }>("/notifications");
    setRows(unwrapData(response).data ?? []);
  }

  useEffect(() => {
    load().catch((e) => setMessage(e instanceof Error ? e.message : "Failed"));
  }, []);

  async function markRead(id: number) {
    await apiRequest(`/notifications/${id}/read`, { method: "POST" });
    load();
  }

  async function savePreference(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await apiRequest("/notification-preferences", {
      method: "POST",
      body: JSON.stringify({
        event_key: form.get("event_key"),
        in_app_enabled: form.get("in_app_enabled") === "on",
        email_enabled: form.get("email_enabled") === "on",
        sms_enabled: form.get("sms_enabled") === "on",
        whatsapp_enabled: form.get("whatsapp_enabled") === "on",
        digest_mode: form.get("digest_mode") === "on",
      }),
    });
    setMessage("Preference saved.");
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <h1 className="text-3xl font-semibold">Notifications & Alerts</h1>
      <form onSubmit={savePreference} className="mt-6 grid max-w-2xl gap-3 rounded border border-slate-800 p-4">
        <input name="event_key" placeholder="Event key (e.g., payroll_approved)" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
        <label className="text-sm"><input name="in_app_enabled" type="checkbox" defaultChecked className="mr-2" />In-app</label>
        <label className="text-sm"><input name="email_enabled" type="checkbox" defaultChecked className="mr-2" />Email</label>
        <label className="text-sm"><input name="sms_enabled" type="checkbox" className="mr-2" />SMS</label>
        <label className="text-sm"><input name="whatsapp_enabled" type="checkbox" className="mr-2" />WhatsApp</label>
        <label className="text-sm"><input name="digest_mode" type="checkbox" className="mr-2" />Digest mode</label>
        <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Save Preference</button>
      </form>
      <div className="mt-8 space-y-2">
        {rows.map((n) => (
          <div key={n.id} className="rounded border border-slate-800 p-3 text-sm">
            <div className="font-medium">{n.title}</div>
            <div className="text-slate-300">{n.body}</div>
            <div className="mt-2 flex items-center gap-3">
              <span className="text-xs">{n.status}</span>
              <button onClick={() => markRead(n.id)} className="rounded border border-slate-700 px-2 py-1 text-xs">Mark read</button>
            </div>
          </div>
        ))}
      </div>
      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
