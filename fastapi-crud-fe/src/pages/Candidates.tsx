import { useEffect, useState } from "react";
import api from "../api";
import type { Candidate } from "../types";
import CandidateUploadForm from "@/forms/CandidateUploadForm.tsx";

export default function CandidatesPage() {
  const [rows, setRows] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get<Candidate[]>("/candidates");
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
      <h1 className="text-xl font-semibold">My Candidates</h1>
      <CandidateUploadForm onCreated={() => load()} />
      <div className="border rounded-md overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr className="border-b">
              <th className="text-left p-2">ID</th>
              <th className="text-left p-2">Name</th>
              <th className="text-left p-2">Email</th>
              <th className="text-left p-2">Years</th>
              <th className="text-left p-2">Skills</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="p-2" colSpan={5}>Loading…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="p-2" colSpan={5}>No candidates yet.</td></tr>
            ) : (
              rows.map((c) => (
                <tr key={c.candidate_id} className="border-b">
                  <td className="p-2">{c.candidate_id}</td>
                  <td className="p-2">{c.name}</td>
                  <td className="p-2">{c.email}</td>
                  <td className="p-2">{c.years_exp}</td>
                  <td className="p-2">{c.skills.map(s => s.name).join(", ") || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
