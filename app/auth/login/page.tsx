"use client";

import { FormEvent, useState } from "react";
import { apiRequest, setAuthToken, unwrapData } from "@/lib/api";

type LoginResponse = { token: string };

export default function LoginPage() {
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      const response = await apiRequest<{ data: LoginResponse }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const payload = unwrapData(response);
      setAuthToken(payload.token);
      setMessage("Login successful. Token saved in browser.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Login failed.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-md px-6 py-12">
        <h1 className="text-2xl font-semibold">Login</h1>
        <form onSubmit={onSubmit} className="mt-6 grid gap-4">
          <input
            name="email"
            type="email"
            placeholder="Email"
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
            required
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
            required
          />
          <button className="rounded-lg bg-cyan-400 px-4 py-2 font-semibold text-slate-900">
            Login
          </button>
        </form>
        {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
      </div>
    </main>
  );
}
