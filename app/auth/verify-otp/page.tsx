"use client";

import { FormEvent, useState } from "react";
import { apiRequest } from "@/lib/api";

export default function VerifyOtpPage() {
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("/auth/verify-signup-otp", {
        method: "POST",
        body: JSON.stringify({
          email: form.get("email"),
          otp: form.get("otp"),
        }),
      });
      setMessage("Verification successful. You can now login.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Verification failed");
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-md px-6 py-12">
        <h1 className="text-2xl font-semibold">Verify Signup OTP</h1>
        <form onSubmit={onSubmit} className="mt-6 grid gap-4">
          <input name="email" type="email" placeholder="Admin email" className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="otp" type="text" placeholder="6-digit OTP" className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2" required />
          <button className="rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Verify</button>
        </form>
        {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
      </div>
    </main>
  );
}
