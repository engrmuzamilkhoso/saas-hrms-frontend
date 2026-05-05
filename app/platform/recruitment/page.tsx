"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";
import { useToast } from "@/components/ToastProvider";

type Candidate = { id: number; full_name: string; email: string; stage: string; status: string };
type Job = { id: number; title: string };

export default function RecruitmentModulePage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [message, setMessage] = useState("");
  const { pushToast } = useToast();

  async function load() {
    try {
      const j = await apiRequest<{ data: { data: Job[] } }>("/job-postings");
      const c = await apiRequest<{ data: { data: Candidate[] } }>("/candidates");
      setJobs(unwrapData(j).data ?? []);
      setCandidates(unwrapData(c).data ?? []);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Failed to load recruitment data.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createJob(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await apiRequest("/job-postings", {
      method: "POST",
      body: JSON.stringify({
        title: form.get("title"),
        job_description: form.get("job_description"),
        openings: Number(form.get("openings") || 1),
      }),
    });
    setMessage("Job posted.");
    pushToast("Job created");
    load();
  }

  async function addCandidate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await apiRequest("/candidates", {
      method: "POST",
      body: JSON.stringify({
        job_posting_id: Number(form.get("job_posting_id")),
        full_name: form.get("full_name"),
        email: form.get("email"),
        source: form.get("source"),
        use_ai_parse: form.get("use_ai_parse") === "on",
      }),
    });
    setMessage("Candidate added.");
    pushToast("Candidate added");
    load();
  }

  async function markHired(id: number) {
    await apiRequest(`/candidates/${id}/accept-offer`, { method: "POST" });
    setMessage("Candidate converted to employee.");
    pushToast("Candidate converted to employee");
    load();
  }

  async function getLinkedInUrl(jobPostingId: number) {
    const res = await apiRequest<{ data: { auth_url: string } }>(`/candidate-portal/linkedin/auth-url?job_posting_id=${jobPostingId}`);
    setMessage(`LinkedIn OAuth URL: ${unwrapData(res).auth_url}`);
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <h1 className="text-3xl font-semibold">Recruitment & ATS</h1>
      <div className="mt-6 grid gap-8 xl:grid-cols-2">
        <form onSubmit={createJob} className="grid gap-3 rounded border border-slate-800 p-4">
          <h2 className="text-lg">Create Job</h2>
          <input name="title" placeholder="Job title" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <textarea name="job_description" placeholder="Job description" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="openings" type="number" min={1} defaultValue={1} className="rounded border border-slate-700 bg-slate-900 px-3 py-2" />
          <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Create Job</button>
        </form>

        <form onSubmit={addCandidate} className="grid gap-3 rounded border border-slate-800 p-4">
          <h2 className="text-lg">Add Candidate</h2>
          <select name="job_posting_id" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required>
            <option value="">Select job</option>
            {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
          </select>
          <input name="full_name" placeholder="Full name" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <input name="email" type="email" placeholder="Email" className="rounded border border-slate-700 bg-slate-900 px-3 py-2" required />
          <select name="source" className="rounded border border-slate-700 bg-slate-900 px-3 py-2">
            <option value="manual">Manual</option>
            <option value="cv_upload">CV Upload</option>
            <option value="linkedin">LinkedIn</option>
          </select>
          <p className="text-xs text-slate-400">Tip: For LinkedIn, use the OAuth URL button below and complete handshake.</p>
          <label className="text-sm"><input name="use_ai_parse" type="checkbox" className="mr-2" />Use AI parse (5 credits)</label>
          <button className="rounded bg-cyan-400 px-4 py-2 font-semibold text-slate-900">Add Candidate</button>
          {jobs[0] && (
            <button type="button" onClick={() => getLinkedInUrl(jobs[0].id)} className="rounded border border-slate-700 px-4 py-2 text-sm">
              Get LinkedIn OAuth URL (sample)
            </button>
          )}
        </form>
      </div>

      <div className="mt-8 space-y-2">
        {candidates.map((c) => (
          <div key={c.id} className="rounded border border-slate-800 p-3 text-sm">
            {c.full_name} ({c.email}) - {c.stage} / {c.status}
            <button onClick={() => markHired(c.id)} className="ml-3 rounded border border-slate-700 px-2 py-1 text-xs">Accept Offer</button>
          </div>
        ))}
      </div>
      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
