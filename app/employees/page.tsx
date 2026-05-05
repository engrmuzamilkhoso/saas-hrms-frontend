"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

type Employee = {
  id: number;
  employee_code: string;
  full_name: string;
  email: string;
  designation?: string | null;
  employment_status: string;
};

export default function EmployeesPage() {
  const [rows, setRows] = useState<Employee[]>([]);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    async function run() {
      try {
        const response = await apiRequest<{ data?: { data?: Employee[] } | Employee[] }>(
          "/employees"
        );
        const maybePaginated = response.data as { data?: Employee[] } | Employee[] | undefined;
        const list = Array.isArray(maybePaginated)
          ? maybePaginated
          : maybePaginated?.data ?? [];
        setRows(list);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load employees");
      }
    }

    run();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="text-3xl font-semibold">Employees</h1>
        {error && <p className="mt-3 text-sm text-rose-300">{error}</p>}

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-slate-300">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-slate-400" colSpan={5}>
                    No employees found.
                  </td>
                </tr>
              ) : (
                rows.map((employee) => (
                  <tr key={employee.id} className="border-t border-slate-800">
                    <td className="px-4 py-3">{employee.employee_code}</td>
                    <td className="px-4 py-3">{employee.full_name}</td>
                    <td className="px-4 py-3">{employee.email}</td>
                    <td className="px-4 py-3">{employee.designation ?? "-"}</td>
                    <td className="px-4 py-3">{employee.employment_status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
