"use client";

import { FormEvent, useState } from "react";
import { apiRequest } from "@/lib/api";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string>("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const form = new FormData(event.currentTarget);
    const body = {
      organization_name: form.get("organization_name"),
      slug: form.get("slug"),
      country_code: form.get("country_code"),
      industry: form.get("industry"),
      default_currency: form.get("default_currency"),
      timezone: form.get("timezone"),
      admin_name: form.get("admin_name"),
      admin_email: form.get("admin_email"),
      password: form.get("password"),
    };

    try {
      await apiRequest("/auth/register-organization", {
        method: "POST",
        body: JSON.stringify(body),
      });
      setMessage("Organization registered. Verify OTP from email to activate.");
      event.currentTarget.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Request failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
      <main className="min-h-screen bg-slate-950 text-slate-100">
        <div className="mx-auto max-w-2xl px-6 py-12">
          <h1 className="text-3xl font-semibold">Create Organization</h1>
          <form onSubmit={onSubmit} className="mt-6 grid gap-4">
            {[
              ["organization_name", "Organization Name"],
              ["slug", "Slug"],
              ["country_code", "Country Code (PK/UAE)"],
              ["industry", "Industry"],
              ["default_currency", "Currency (PKR/AED)"],
              ["timezone", "Timezone"],
              ["admin_name", "Admin Name"],
              ["admin_email", "Admin Email"],
              ["password", "Password"],
            ].map(([name, label]) => (
                <label key={name} className="grid gap-1">
                  <span className="text-sm text-slate-300">{label}</span>
                  <input
                      name={name}
                      type={name === "password" ? "password" : "text"}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
                      required
                  />
                </label>
            ))}
            <button
                disabled={loading}
                className="mt-2 rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-slate-900 disabled:opacity-70"
            >
              {loading ? "Creating..." : "Create organization"}
            </button>
          </form>
          {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
        </div>
      </main>
  );
}
