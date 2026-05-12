"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest, setAuthToken, unwrapData } from "@/lib/api";

type LoginResponse = { token: string };

export default function LoginPage() {
  const router = useRouter();
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [message,  setMessage]  = useState<{ text: string; ok: boolean } | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await apiRequest<{ data: LoginResponse }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email:    form.get("email"),
          password: form.get("password"),
        }),
      });
      const payload = unwrapData(response);
      setAuthToken(payload.token);
      setMessage({ text: "Login successful. Redirecting…", ok: true });
      setTimeout(() => router.push("/platform/admin"), 1000);
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Invalid email or password.", ok: false });
    } finally {
      setLoading(false);
    }
  }

  return (
      <main className="min-h-screen bg-[#07090f] text-slate-100 flex items-center justify-center px-6 py-16">

        {/* Background glows */}
        <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[520px] w-[720px] rounded-full bg-cyan-500/5 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-[300px] w-[400px] rounded-full bg-cyan-400/3 blur-3xl" />
        </div>

        <div className="relative w-full max-w-md">

          {/* Logo / Brand mark */}
          <div className="mb-8 flex flex-col items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-500/30 bg-cyan-500/10 shadow-lg shadow-cyan-500/10">
              <svg className="h-6 w-6 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0110 0v4" />
              </svg>
            </div>
            <div className="text-center">
            <span className="inline-block mb-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold tracking-widest text-cyan-400 uppercase">
              Secure Access
            </span>
              <h1 className="text-3xl font-bold tracking-tight text-white">Welcome back</h1>
              <p className="mt-1.5 text-sm text-slate-500">Sign in to your organization's workspace</p>
            </div>
          </div>

          {/* Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm shadow-2xl shadow-black/40">
            <form onSubmit={onSubmit} noValidate>

              <div className="px-8 pt-8 pb-6 flex flex-col gap-5">

                {/* Email */}
                <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
                  Email Address
                </span>
                  <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-600">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="M2 7l10 7 10-7" />
                    </svg>
                  </span>
                    <input
                        name="email"
                        type="email"
                        placeholder="jane@example.com"
                        required
                        autoComplete="email"
                        className="w-full rounded-xl border border-slate-700/60 bg-slate-900/80 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-200 focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/15"
                    />
                  </div>
                </label>

                {/* Password */}
                <label className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                  <span className="text-xs font-medium tracking-wide text-slate-400 uppercase">
                    Password
                  </span>
                    <a href="/forgot-password" className="text-xs text-cyan-500 hover:text-cyan-400 transition-colors">
                      Forgot password?
                    </a>
                  </div>
                  <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-600">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0110 0v4" />
                    </svg>
                  </span>
                    <input
                        name="password"
                        type={showPass ? "text" : "password"}
                        placeholder="••••••••"
                        required
                        autoComplete="current-password"
                        className="w-full rounded-xl border border-slate-700/60 bg-slate-900/80 pl-10 pr-11 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all duration-200 focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/15"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label={showPass ? "Hide password" : "Show password"}
                        className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-300 transition-colors"
                    >
                      {showPass ? (
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
                            <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                          </svg>
                      ) : (
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                      )}
                    </button>
                  </div>
                </label>

              </div>

              {/* Footer strip */}
              <div className="flex flex-col gap-3 rounded-b-2xl border-t border-slate-800 bg-slate-900/80 px-8 py-5">

                {/* Banner */}
                {message && (
                    <p className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm border ${
                        message.ok
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-red-500/10 text-red-400 border-red-500/20"
                    }`}>
                      {message.ok ? (
                          <svg className="h-4 w-4 shrink-0" viewBox="0 0 12 12" fill="none">
                            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                      ) : (
                          <svg className="h-4 w-4 shrink-0" viewBox="0 0 12 12" fill="none">
                            <path d="M6 1v5M6 9v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2" />
                          </svg>
                      )}
                      {message.text}
                    </p>
                )}

                {/* Submit */}
                <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-slate-900 transition-all duration-200 hover:bg-cyan-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                      <>
                        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
                        </svg>
                        Signing in…
                      </>
                  ) : (
                      <>
                        Sign in
                        <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                          <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </>
                  )}
                </button>

                <p className="text-center text-xs text-slate-600">
                  Don&apos;t have an account?{" "}
                  <a href="/register" className="text-cyan-500 hover:text-cyan-400 transition-colors">
                    Create organization
                  </a>
                </p>

              </div>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-slate-700">
            Protected by industry-standard encryption
          </p>

        </div>
      </main>
  );
}
