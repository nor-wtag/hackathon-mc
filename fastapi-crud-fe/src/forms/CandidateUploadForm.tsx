import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "../api";
import type { CandidateCreateResponse } from "../types";

type Props = {
  onCreated?: (c: CandidateCreateResponse) => void;
};

export default function CandidateUploadForm({ onCreated }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [github, setGithub] = useState("");
  const [resume, setResume] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!resume) {
      setErr("Please attach a resume file.");
      return;
    }
    setErr(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("name", name);
      fd.append("email", email);
      if (github) fd.append("github_handle", github);
      fd.append("resume", resume);
      const { data } = await api.post<CandidateCreateResponse>("/candidates", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onCreated?.(data);
      setName("");
      setEmail("");
      setGithub("");
      setResume(null);
    } catch (e: any) {
      const detail = e?.response?.data?.detail ?? e?.message ?? "Upload failed";
      setErr(String(detail));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="shadow-sm">
      <form onSubmit={submit}>
        <CardContent className="grid gap-3 pt-6">
          <div className="grid gap-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="gh">GitHub (optional)</Label>
            <Input id="gh" value={github} onChange={(e) => setGithub(e.target.value)} placeholder="username" />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="resume">Resume</Label>
            <Input id="resume" type="file" accept=".txt,.pdf,.doc,.docx" onChange={(e) => setResume(e.target.files?.[0] ?? null)} required />
          </div>

          {err && <p className="text-sm text-red-600">{err}</p>}
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Uploading..." : "Upload"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
