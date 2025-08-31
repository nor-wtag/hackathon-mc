// src/pages/JobsPage.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import type { Job } from "../types";
import JobCreateForm from "../forms/JobCreateForm";
import { Button } from "@/components/ui/button";

export default function JobsPage() {
  const [rows, setRows] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  const role = (localStorage.getItem("role") || "").toLowerCase();
  const isAdmin = role === "admin";

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get<Job[]>("/jobs");
      setRows(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="max-w-5xl mx-auto p-4 grid gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Jobs</h1>
        {isAdmin && (
          <Button variant="outline" onClick={load} disabled={loading}>
            {loading ? "Refreshing…" : "Refresh"}
          </Button>
        )}
      </div>

      {/* Admin-only create form */}
      {isAdmin && <JobCreateForm onCreated={() => load()} />}

      <div className="border rounded-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="border-b">
              <th className="text-left p-2">ID</th>
              <th className="text-left p-2">Title</th>
              <th className="text-left p-2">Skills</th>
              <th className="text-left p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="p-2" colSpan={4}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="p-2" colSpan={4}>No jobs yet.</td></tr>
            ) : (
              rows.map((j) => (
                <tr key={j.job_id} className="border-b">
                  <td className="p-2">{j.job_id}</td>
                  <td className="p-2">{j.title}</td>
                  <td className="p-2">{j.required_skills.join(", ")}</td>
                  <td className="p-2">
                    <Button
                      size="sm"
                      onClick={() => nav(`/rank?job=${j.job_id}`)}
                    >
                      View ranking
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
