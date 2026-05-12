"use client";

import { FormEvent, useState } from "react";
import { apiRequest } from "@/lib/api";

// ─── style tokens ─────────────────────────────────────────────────────────────
const baseField =
    "w-full rounded-xl border bg-slate-900/80 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none ring-0 transition-all duration-200 focus:ring-2";

const cls = {
  normal:  `${baseField} border-slate-700/60 focus:border-cyan-500/60 focus:ring-cyan-500/15`,
  error:   `${baseField} border-red-500/70   focus:border-red-500/70  focus:ring-red-500/15`,
  success: `${baseField} border-emerald-500/50 focus:border-emerald-500/50 focus:ring-emerald-500/10`,
  select:  `appearance-none cursor-pointer ${baseField} border-slate-700/60 focus:border-cyan-500/60 focus:ring-cyan-500/15`,
  selectErr: `appearance-none cursor-pointer ${baseField} border-red-500/70 focus:border-red-500/70 focus:ring-red-500/15`,
};

const labelCls = "flex flex-col gap-1.5";
const spanCls  = "text-xs font-medium tracking-wide text-slate-400 uppercase";
const errCls   = "mt-0.5 text-xs text-red-400 flex items-center gap-1";

// ─── password policy ──────────────────────────────────────────────────────────
const PWD_RULES = [
  { label: "At least 8 characters",        test: (p: string) => p.length >= 8 },
  { label: "One uppercase letter (A–Z)",    test: (p: string) => /[A-Z]/.test(p) },
  { label: "One lowercase letter (a–z)",    test: (p: string) => /[a-z]/.test(p) },
  { label: "One number (0–9)",              test: (p: string) => /\d/.test(p) },
  { label: "One special character (!@#…)", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

function strengthInfo(passed: number) {
  if (passed <= 1) return { text: "Weak",        color: "bg-red-500",    width: "w-1/5" };
  if (passed === 2) return { text: "Fair",        color: "bg-orange-400", width: "w-2/5" };
  if (passed === 3) return { text: "Good",        color: "bg-yellow-400", width: "w-3/5" };
  if (passed === 4) return { text: "Strong",      color: "bg-cyan-400",   width: "w-4/5" };
  return              { text: "Very strong",  color: "bg-emerald-400", width: "w-full" };
}

// ─── timezone groups ──────────────────────────────────────────────────────────
const TZ_GROUPS: { label: string; zones: string[] }[] = [
  {
    label: "Middle East & South Asia",
    zones: [
      "Asia/Karachi","Asia/Kolkata","Asia/Dhaka","Asia/Colombo","Asia/Kathmandu",
      "Asia/Kabul","Asia/Tehran","Asia/Baghdad","Asia/Kuwait","Asia/Riyadh",
      "Asia/Dubai","Asia/Muscat","Asia/Beirut","Asia/Amman","Asia/Istanbul",
    ],
  },
  {
    label: "South-East & East Asia",
    zones: [
      "Asia/Singapore","Asia/Kuala_Lumpur","Asia/Bangkok","Asia/Jakarta",
      "Asia/Shanghai","Asia/Hong_Kong","Asia/Taipei","Asia/Tokyo","Asia/Seoul","Asia/Manila",
    ],
  },
  { label: "Africa",   zones: ["Africa/Cairo","Africa/Lagos","Africa/Nairobi","Africa/Johannesburg","Africa/Casablanca"] },
  { label: "Europe",   zones: ["Europe/London","Europe/Paris","Europe/Berlin","Europe/Madrid","Europe/Rome","Europe/Amsterdam","Europe/Brussels","Europe/Zurich","Europe/Stockholm","Europe/Moscow"] },
  { label: "Americas", zones: ["America/New_York","America/Chicago","America/Denver","America/Los_Angeles","America/Toronto","America/Vancouver","America/Sao_Paulo","America/Mexico_City","America/Bogota","America/Buenos_Aires"] },
  { label: "Pacific & Australia", zones: ["Australia/Sydney","Australia/Melbourne","Australia/Perth","Pacific/Auckland","Pacific/Honolulu"] },
  { label: "UTC",      zones: ["UTC"] },
];

// ─── validation helpers ───────────────────────────────────────────────────────
type Errors = Partial<Record<string, string>>;

function validate(fields: Record<string, string>, password: string, confirm: string): Errors {
  const e: Errors = {};

  if (!fields.organization_name?.trim())        e.organization_name = "Organization name is required.";
  if (!fields.country_code?.trim())             e.country_code      = "Country code is required.";
  else if (!/^[A-Za-z]{2,5}$/.test(fields.country_code.trim())) e.country_code = "Enter a valid code (e.g. PK, UAE).";
  if (!fields.industry?.trim())                 e.industry          = "Industry is required.";
  if (!fields.default_currency?.trim())         e.default_currency  = "Currency is required.";
  else if (!/^[A-Za-z]{3}$/.test(fields.default_currency.trim())) e.default_currency = "Enter a 3-letter currency code (e.g. PKR).";
  if (!fields.timezone)                         e.timezone          = "Please select a timezone.";

  if (!fields.admin_name?.trim())               e.admin_name        = "Full name is required.";
  if (!fields.admin_email?.trim())              e.admin_email       = "Email address is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.admin_email)) e.admin_email = "Enter a valid email address.";

  const passedRules = PWD_RULES.filter((r) => r.test(password)).length;
  if (!password)                                e.password          = "Password is required.";
  else if (passedRules < PWD_RULES.length)      e.password          = "Password does not meet the policy requirements.";

  if (!confirm)                                 e.confirm_password  = "Please confirm your password.";
  else if (password !== confirm)                e.confirm_password  = "Passwords do not match.";

  return e;
}

// ─── small reusable error message ─────────────────────────────────────────────
function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return (
      <p className={errCls}>
        <svg className="h-3 w-3 shrink-0" viewBox="0 0 12 12" fill="none">
          <path d="M6 1v5M6 9v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2" />
        </svg>
        {msg}
      </p>
  );
}

// ─── component ────────────────────────────────────────────────────────────────
export default function RegisterPage() {
  const [loading,   setLoading]   = useState(false);
  const [banner,    setBanner]    = useState<{ text: string; ok: boolean } | null>(null);
  const [errors,    setErrors]    = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);

  // controlled password fields only
  const [password, setPassword] = useState("");
  const [confirm,  setConfirm]  = useState("");

  const passedRules = PWD_RULES.filter((r) => r.test(password)).length;
  const strength    = password.length > 0 ? strengthInfo(passedRules) : null;

  // live-revalidate after first submit attempt
  function revalidate(extra: { password?: string; confirm?: string }, form: HTMLFormElement) {
    if (!submitted) return;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setErrors(validate(data, extra.password ?? password, extra.confirm ?? confirm));
  }

  function fieldCls(name: string, isSelect = false) {
    if (!submitted) return isSelect ? cls.select : cls.normal;
    if (errors[name]) return isSelect ? cls.selectErr : cls.error;
    return cls.success;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setBanner(null);

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const errs = validate(data, password, confirm);
    setErrors(errs);

    if (Object.keys(errs).length > 0) {
      setBanner({ text: "Please fix the errors below before submitting.", ok: false });
      return;
    }

    setLoading(true);
    try {

      const detail = JSON.stringify({
        organization_name: data.organization_name,
        country_code:      data.country_code,
        industry:          data.industry,
        default_currency:  data.default_currency,
        timezone:          data.timezone,
        admin_name:        data.admin_name,
        admin_email:       data.admin_email,
        password,
      })


      await apiRequest("/auth/register-organization", {
        method: "POST",
        body: detail,
      });
      setBanner({ text: "Organization registered. Check your email to verify the OTP and activate your account.", ok: true });
      form.reset();
      setPassword("");
      setConfirm("");
      setErrors({});
      setSubmitted(false);
    } catch (error) {
      setBanner({ text: error instanceof Error ? error.message : "Request failed.", ok: false });
    } finally {
      setLoading(false);
    }
  }

  return (
      <main className="min-h-screen bg-[#07090f] text-slate-100 flex items-center justify-center px-6 py-16">
        {/* background glow */}
        <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 h-[500px] w-[900px] rounded-full bg-cyan-500/5 blur-3xl" />
        </div>

        <div className="relative w-full max-w-4xl">

          {/* ── Header ──────────────────────────────────────────────────────── */}
          <div className="mb-8 text-center">
          <span className="inline-block mb-3 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold tracking-widest text-cyan-400 uppercase">
            New Account
          </span>
            <h1 className="text-3xl font-bold tracking-tight text-white">Create your organization</h1>
            <p className="mt-2 text-sm text-slate-500">
              Fill in the details below to register your organization and admin account.
            </p>
          </div>

          {/* ── Card ────────────────────────────────────────────────────────── */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm shadow-2xl shadow-black/40">
            <form onSubmit={onSubmit} noValidate>

              {/* ══ Section 01: Organization ═════════════════════════════════ */}
              <section className="px-10 pt-8 pb-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400 text-xs font-bold">01</div>
                  <div>
                    <h2 className="text-sm font-semibold text-white">Organization Details</h2>
                    <p className="text-xs text-slate-500">Basic information about your company</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                  {/* Organization Name — full width */}
                  <div className={`${labelCls} sm:col-span-2 lg:col-span-3`}>
                    <span className={spanCls}>Organization Name</span>
                    <input
                        name="organization_name"
                        type="text"
                        placeholder="Acme Corp"
                        className={fieldCls("organization_name")}
                        onChange={(e) => revalidate({}, e.currentTarget.form!)}
                    />
                    <FieldError msg={errors.organization_name} />
                  </div>

                  {/* Country Code */}
                  <div className={labelCls}>
                    <span className={spanCls}>Country Code</span>
                    <input
                        name="country_code"
                        type="text"
                        placeholder="e.g. PK, UAE"
                        className={fieldCls("country_code")}
                        onChange={(e) => revalidate({}, e.currentTarget.form!)}
                    />
                    <FieldError msg={errors.country_code} />
                  </div>

                  {/* Industry */}
                  <div className={labelCls}>
                    <span className={spanCls}>Industry</span>
                    <input
                        name="industry"
                        type="text"
                        placeholder="e.g. Retail, SaaS"
                        className={fieldCls("industry")}
                        onChange={(e) => revalidate({}, e.currentTarget.form!)}
                    />
                    <FieldError msg={errors.industry} />
                  </div>

                  {/* Default Currency */}
                  <div className={labelCls}>
                    <span className={spanCls}>Default Currency</span>
                    <input
                        name="default_currency"
                        type="text"
                        placeholder="e.g. PKR, AED"
                        className={fieldCls("default_currency")}
                        onChange={(e) => revalidate({}, e.currentTarget.form!)}
                    />
                    <FieldError msg={errors.default_currency} />
                  </div>

                  {/* Timezone — select, spans remaining columns */}
                  <div className={`${labelCls} sm:col-span-2 lg:col-span-3`}>
                    <span className={spanCls}>Timezone</span>
                    <div className="relative">
                      <select
                          name="timezone"
                          defaultValue=""
                          className={fieldCls("timezone", true)}
                          onChange={(e) => revalidate({}, e.currentTarget.form!)}
                      >
                        <option value="" disabled>Select timezone…</option>
                        {TZ_GROUPS.map((g) => (
                            <optgroup key={g.label} label={g.label}>
                              {g.zones.map((tz) => (
                                  <option key={tz} value={tz}>{tz.replace(/_/g, " ")}</option>
                              ))}
                            </optgroup>
                        ))}
                      </select>
                      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-slate-500">
                      <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                        <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    </div>
                    <FieldError msg={errors.timezone} />
                  </div>

                </div>
              </section>

              <div className="mx-10 border-t border-slate-800" />

              {/* ══ Section 02: Administrator ════════════════════════════════ */}
              <section className="px-10 pt-6 pb-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400 text-xs font-bold">02</div>
                  <div>
                    <h2 className="text-sm font-semibold text-white">Administrator Account</h2>
                    <p className="text-xs text-slate-500">This account will have full admin access</p>
                  </div>
                </div>

                {/* Row 1 — Full Name [6] + Email [6] */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 mb-5">
                  <div className={labelCls}>
                    <span className={spanCls}>Full Name</span>
                    <input
                        name="admin_name"
                        type="text"
                        placeholder="Jane Smith"
                        className={fieldCls("admin_name")}
                        onChange={(e) => revalidate({}, e.currentTarget.form!)}
                    />
                    <FieldError msg={errors.admin_name} />
                  </div>
                  <div className={labelCls}>
                    <span className={spanCls}>Email Address</span>
                    <input
                        name="admin_email"
                        type="email"
                        placeholder="jane@example.com"
                        className={fieldCls("admin_email")}
                        onChange={(e) => revalidate({}, e.currentTarget.form!)}
                    />
                    <FieldError msg={errors.admin_email} />
                  </div>
                </div>

                {/* Row 2 — Password [6] + Confirm Password [6] */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  {/* Password */}
                  <div className="flex flex-col gap-1.5">
                    <span className={spanCls}>Password</span>
                    <input
                        name="password"
                        type="password"
                        value={password}
                        placeholder="••••••••"
                        className={fieldCls("password")}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          revalidate({ password: e.target.value }, e.currentTarget.form!);
                        }}
                    />
                    <FieldError msg={errors.password} />

                    {/* Strength bar + checklist */}
                    {password.length > 0 && strength && (
                        <div className="mt-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="relative h-1.5 flex-1 rounded-full bg-slate-800 overflow-hidden">
                              <div className={`absolute left-0 top-0 h-full rounded-full transition-all duration-500 ${strength.color} ${strength.width}`} />
                            </div>
                            <span className="text-xs text-slate-500 w-20 text-right">{strength.text}</span>
                          </div>
                          <ul className="space-y-0.5">
                            {PWD_RULES.map((rule) => {
                              const ok = rule.test(password);
                              return (
                                  <li key={rule.label} className={`flex items-center gap-1.5 text-xs transition-colors duration-200 ${ok ? "text-emerald-400" : "text-slate-500"}`}>
                                    <svg className="h-3 w-3 shrink-0" viewBox="0 0 12 12" fill="none">
                                      {ok
                                          ? <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                          : <circle cx="6" cy="6" r="2" fill="currentColor" opacity="0.4" />
                                      }
                                    </svg>
                                    {rule.label}
                                  </li>
                              );
                            })}
                          </ul>
                        </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="flex flex-col gap-1.5">
                    <span className={spanCls}>Confirm Password</span>
                    <input
                        name="confirm_password"
                        type="password"
                        value={confirm}
                        placeholder="••••••••"
                        className={fieldCls("confirm_password")}
                        onChange={(e) => {
                          setConfirm(e.target.value);
                          revalidate({ confirm: e.target.value }, e.currentTarget.form!);
                        }}
                    />
                    {/* match indicator (only when field has content) */}
                    {confirm.length > 0 && !errors.confirm_password && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-emerald-400">
                          <svg className="h-3 w-3 shrink-0" viewBox="0 0 12 12" fill="none">
                            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          Passwords match
                        </p>
                    )}
                    <FieldError msg={errors.confirm_password} />
                  </div>

                </div>
              </section>

              {/* ── Footer ───────────────────────────────────────────────── */}
              <div className="flex flex-col gap-3 rounded-b-2xl border-t border-slate-800 bg-slate-900/80 px-10 py-5">
                {banner && (
                    <p className={`rounded-lg px-4 py-2.5 text-sm border ${
                        banner.ok
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-red-500/10 text-red-400 border-red-500/20"
                    }`}>
                      {banner.text}
                    </p>
                )}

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
                        Creating organization…
                      </>
                  ) : "Create organization →"}
                </button>

                <p className="text-center text-xs text-slate-600">
                  Already have an account?{" "}
                  <a href="/auth/login" className="text-cyan-500 hover:text-cyan-400 transition-colors">Sign in</a>
                </p>
              </div>

            </form>
          </div>
        </div>
      </main>
  );
}
