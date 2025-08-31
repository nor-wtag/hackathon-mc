import { useState } from "react";
import api from "../api";
import type { ScheduleProposal } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ScheduleProposeForm() {
  const [email1, setEmail1] = useState("");
  const [email2, setEmail2] = useState("");
  const [duration, setDuration] = useState(45);
  const [tz, setTz] = useState("Asia/Dhaka");

  const [slots, setSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setSlots([]);
    setLoading(true);
    try {
      const { data } = await api.post<ScheduleProposal>("/schedule/propose", {
        participants: [email1, email2],
        duration_min: duration,
        timezone: tz,
      });
      setSlots(data.slots || []);
    } catch (e: any) {
      setErr(String(e?.response?.data?.detail ?? e?.message ?? "Failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="shadow-sm">
      <form onSubmit={submit}>
        <CardContent className="grid gap-3 pt-6">
          <div className="grid md:grid-cols-3 gap-3">
            <div className="grid gap-2">
              <Label>Recruiter email</Label>
              <Input value={email1} onChange={(e) => setEmail1(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label>Candidate email</Label>
              <Input value={email2} onChange={(e) => setEmail2(e.target.value)} required />
            </div>
            <div className="grid gap-2">
              <Label>Duration (min)</Label>
              <Input type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value || 0))} />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Timezone</Label>
              <Input value={tz} onChange={(e) => setTz(e.target.value)} />
            </div>
          </div>
          {err && <p className="text-sm text-red-600">{err}</p>}
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Proposing..." : "Propose slots"}
          </Button>
        </CardFooter>
      </form>

      {slots.length > 0 && (
        <div className="p-4 border-t">
          <h3 className="font-semibold">Suggested slots</h3>
          <ul className="list-disc pl-5 text-sm mt-2">
            {slots.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
