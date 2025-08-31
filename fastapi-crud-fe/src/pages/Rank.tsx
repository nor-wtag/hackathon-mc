import { useEffect, useMemo, useState } from "react";
import api from "../api";
import type { Job, RankRow } from "../types";
import RankTable from "../components/RankTable";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function RankPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobId, setJobId] = useState<number | null>(null);
  const [rows, setRows] = useState<RankRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sp] = useSearchParams();

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get<Job[]>("/jobs");
        setJobs(data);
        const q = Number(sp.get("job") || "");
        if (q) setJobId(q);
      } catch (e) {
        console.error(e);
      }
    })();
  }, [sp]);

  const job = useMemo(() => jobs.find(j => j.job_id === jobId) || null, [jobs, jobId]);

  async function runRanking() {
    if (!jobId) return;
    setErr(null);
    setLoading(true);
    try {
      const { data } = await api.post<RankRow[]>(`/rank/${jobId}`);
      setRows(data);
    } catch (e: any) {
      setErr(String(e?.response?.data?.detail ?? e?.message ?? "Ranking failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto p-4 grid gap-6">
      <h1 className="text-xl font-semibold">Candidate Ranking</h1>

      <div className="flex items-end gap-3">
        <div>
          <label className="block text-sm mb-1">Job</label>
          <select
            className="h-10 border rounded-md px-3 text-sm"
            value={jobId ?? ""}
            onChange={(e) => setJobId(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Select job</option>
            {jobs.map((j) => (
              <option key={j.job_id} value={j.job_id}>{j.title}</option>
            ))}
          </select>
        </div>
        <Button onClick={runRanking} disabled={!jobId || loading}>
          {loading ? "Ranking…" : "Run ranking"}
        </Button>
      </div>

      {job && <p className="text-xs text-muted-foreground">JD: {job.jd_text}</p>}
      {err && <p className="text-sm text-red-600">{err}</p>}

      <RankTable rows={rows} loading={loading} />
    </div>
  );
}
