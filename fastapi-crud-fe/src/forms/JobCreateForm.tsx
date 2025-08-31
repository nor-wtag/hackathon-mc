// src/forms/JobCreateForm.tsx
import { useState } from "react";
import api from "../api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Job } from "../types";

type Props = { onCreated?: (job?: Job) => void }; // optional arg to avoid TS mismatch

export default function JobCreateForm({ onCreated }: Props) {
  const [title, setTitle] = useState("");
  const [jd, setJd] = useState("");
  const [skills, setSkills] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const required_skills = skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const { data } = await api.post<Job>("/jobs", {
        title,
        jd_text: jd,
        required_skills,
      });

      onCreated?.(data);
      setTitle("");
      setJd("");
      setSkills("");
    } catch (e: any) {
      setErr(String(e?.response?.data?.detail ?? e?.message ?? "Create failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="shadow-sm">
      <form onSubmit={submit}>
        <CardContent className="grid gap-3 pt-6">
          <div className="grid gap-2">
            <Label>Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label>Job description</Label>
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              className="min-h-[120px] w-full rounded-md border p-3 text-sm"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label>Required skills (comma-separated)</Label>
            <Input
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="python, fastapi, postgres, docker"
            />
          </div>
          {err && <p className="text-sm text-red-600">{err}</p>}
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating..." : "Create job"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
