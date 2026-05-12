"use client";

import { useEffect, useState } from "react";
import { apiRequest, unwrapData } from "@/lib/api";

export default function ReportsModulePage() {
  const [headcount, setHeadcount] = useState<any>(null);
  const [attrition, setAttrition] = useState<any>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const h = await apiRequest("/reports/headcount");
        const a = await apiRequest("/reports/attrition");
        setHeadcount(unwrapData(h as any));
        setAttrition(unwrapData(a as any));
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Failed to load reports.");
      }
    })();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <h1 className="text-3xl font-semibold">Reporting & Analytics</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded border border-slate-800 p-4">
          <h2 className="font-semibold">Headcount</h2>
          {headcount && <pre className="mt-2 text-xs text-slate-300">{JSON.stringify(headcount, null, 2)}</pre>}
        </div>
        <div className="rounded border border-slate-800 p-4">
          <h2 className="font-semibold">Attrition</h2>
          {attrition && <pre className="mt-2 text-xs text-slate-300">{JSON.stringify(attrition, null, 2)}</pre>}
        </div>
      </div>
      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
