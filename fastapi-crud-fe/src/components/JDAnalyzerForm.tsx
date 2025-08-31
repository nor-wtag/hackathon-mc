import { useState } from "react";
import api from "../api";
import type { JDAnalysis } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export default function JDAnalyzerForm() {
  const [text, setText] = useState("");
  const [res, setRes] = useState<JDAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function analyze(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setRes(null);
    setLoading(true);
    try {
      const { data } = await api.post<JDAnalysis>("/audit/jd", { jd_text: text });
      setRes(data);
    } catch (e: any) {
      setErr(String(e?.response?.data?.detail ?? e?.message ?? "Analyze failed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="shadow-sm">
      <form onSubmit={analyze}>
        <CardContent className="grid gap-3 pt-6">
          <div className="grid gap-2">
            <Label>Paste JD text</Label>
            <textarea
              className="min-h-[140px] w-full border rounded-md p-3 text-sm"
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
            />
          </div>
          {err && <p className="text-sm text-red-600">{err}</p>}
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Analyzing..." : "Analyze JD"}
          </Button>
        </CardFooter>
      </form>

      {res && (
        <div className="p-4 border-t space-y-3">
          <h3 className="font-semibold">Issues</h3>
          {res.issues.length === 0 ? (
            <p className="text-sm">No flagged terms found.</p>
          ) : (
            <ul className="list-disc pl-5 text-sm">
              {res.issues.map((i, idx) => (
                <li key={idx}>
                  <span className="font-medium">{i.term}</span> → try <span className="italic">“{i.suggestion}”</span> (pos {i.pos})
                </li>
              ))}
            </ul>
          )}
          <p className="text-sm text-muted-foreground">
            Readability tip: {res.readability_hint}
          </p>
        </div>
      )}
    </Card>
  );
}
