import { useEffect, useMemo, useState } from "react";
import api from "../api";
import type {
  Candidate,
  Job,
  ScreeningQuestion,
  ScreeningStartResponse,
  ScreeningSummary,
} from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function ScreeningPanel() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [cands, setCands] = useState<Candidate[]>([]);
  const [jobId, setJobId] = useState<number | null>(null);
  const [candId, setCandId] = useState<number | null>(null);

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [qs, setQs] = useState<ScreeningQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [summary, setSummary] = useState<ScreeningSummary | null>(null);

  const [loadingStart, setLoadingStart] = useState(false);
  const [loadingQ, setLoadingQ] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // load jobs (admin) and user candidates
  useEffect(() => {
    (async () => {
      try {
        const [jobsRes, candsRes] = await Promise.all([
          api.get<Job[]>("/jobs"),
          api.get<Candidate[]>("/candidates"),
        ]);
        setJobs(jobsRes.data);
        setCands(candsRes.data);
      } catch (e: any) {
        // /jobs requires admin, so ignore if forbidden
        if (e?.response?.status !== 403) {
          console.error(e);
        }
      }
    })();
  }, []);

  const selectedJob = useMemo(() => jobs.find(j => j.job_id === jobId) || null, [jobs, jobId]);
  const selectedCand = useMemo(() => cands.find(c => c.candidate_id === candId) || null, [cands, candId]);

  async function start() {
    if (!jobId || !candId) {
      setErr("Pick a job and a candidate first.");
      return;
    }
    setErr(null);
    setLoadingStart(true);
    setSummary(null);
    try {
      const { data } = await api.post<ScreeningStartResponse>("/screenings/start", {
        job_id: jobId,
        candidate_id: candId,
      });
      setSessionId(data.session_id);
      setQs(data.questions);
      setAnswers({});
    } catch (e: any) {
      setErr(String(e?.response?.data?.detail ?? e?.message ?? "Start failed"));
    } finally {
      setLoadingStart(false);
    }
  }

  async function submitOne(qid: string) {
    if (!sessionId) return;
    const text = answers[qid] ?? "";
    if (!text.trim()) return;
    setLoadingQ(qid);
    try {
      const { data } = await api.post<ScreeningSummary>("/screenings/answer", {
        session_id: sessionId,
        question_id: qid,
        text,
      });
      setSummary(data);
    } catch (e: any) {
      setErr(String(e?.response?.data?.detail ?? e?.message ?? "Answer failed"));
    } finally {
      setLoadingQ(null);
    }
  }

  return (
    <div className="grid gap-6">
      {/* pickers */}
      <Card className="p-4">
        <div className="grid md:grid-cols-3 gap-3 items-end">
          <div className="grid gap-2">
            <Label>Job</Label>
            <select
              className="h-10 border rounded-md px-3 text-sm"
              value={jobId ?? ""}
              onChange={(e) => setJobId(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Select a job</option>
              {jobs.map((j) => (
                <option key={j.job_id} value={j.job_id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-2">
            <Label>Candidate</Label>
            <select
              className="h-10 border rounded-md px-3 text-sm"
              value={candId ?? ""}
              onChange={(e) => setCandId(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Select a candidate</option>
              {cands.map((c) => (
                <option key={c.candidate_id} value={c.candidate_id}>
                  {c.name} — {c.email}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Button onClick={start} className="w-full" disabled={loadingStart}>
              {loadingStart ? "Starting..." : "Start screening"}
            </Button>
          </div>
        </div>
        {selectedJob && (
          <p className="text-xs text-muted-foreground mt-2">
            JD preview: {selectedJob.jd_text.slice(0, 140)}{selectedJob.jd_text.length > 140 ? "…" : ""}
          </p>
        )}
        {err && <p className="text-sm text-red-600 mt-2">{err}</p>}
      </Card>

      {/* questions */}
      {qs.length > 0 && (
        <Card className="p-4">
          <h3 className="font-semibold mb-3">Questions</h3>
          <div className="space-y-4">
            {qs.map((q) => (
              <div key={q.id} className="border rounded-md p-3">
                <p className="font-medium">{q.text}</p>
                <ol className="list-decimal pl-5 text-xs text-muted-foreground my-2">
                  {q.rubric.map((r, i) => (
                    <li key={i}>[{i}] {r}</li>
                  ))}
                </ol>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Your answer..."
                    value={answers[q.id] ?? ""}
                    onChange={(e) => setAnswers((s) => ({ ...s, [q.id]: e.target.value }))}
                  />
                  <Button size="sm" onClick={() => submitOne(q.id)} disabled={loadingQ === q.id}>
                    {loadingQ === q.id ? "Scoring..." : "Submit"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* summary */}
      {summary && (
        <Card className="p-4">
          <h3 className="font-semibold mb-2">Summary</h3>
          <p className="text-sm">Final score: <span className="font-semibold">{summary.final_score.toFixed(3)}</span></p>
          <pre className="mt-2 text-xs whitespace-pre-wrap bg-gray-50 p-3 rounded-md border">{summary.transcript || "(in progress…)"}</pre>
        </Card>
      )}
    </div>
  );
}
