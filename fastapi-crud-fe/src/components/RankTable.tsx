import type { RankRow } from "../types";

type Props = { rows: RankRow[]; loading?: boolean };

export default function RankTable({ rows, loading }: Props) {
  if (loading) return <p className="text-sm text-muted-foreground">Ranking...</p>;
  if (!rows.length) return <p className="text-sm">No candidates ranked yet.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[700px] w-full text-sm">
        <thead>
          <tr className="border-b bg-gray-50">
            <th className="text-left p-2">#</th>
            <th className="text-left p-2">Candidate</th>
            <th className="text-left p-2">Email</th>
            <th className="text-left p-2">Score</th>
            <th className="text-left p-2">Skill</th>
            <th className="text-left p-2">Exp</th>
            <th className="text-left p-2">GitHub</th>
            <th className="text-left p-2">Evidence</th>
          </tr>
        </thead>
        <tbody>
          {rows
            .slice()
            .sort((a, b) => b.score - a.score)
            .map((r, i) => (
              <tr key={r.candidate_id} className="border-b">
                <td className="p-2">{i + 1}</td>
                <td className="p-2">{r.name}</td>
                <td className="p-2">{r.email}</td>
                <td className="p-2 font-semibold">{r.score.toFixed(3)}</td>
                <td className="p-2">{r.breakdown.skill_match.toFixed(3)}</td>
                <td className="p-2">{r.breakdown.experience.toFixed(3)}</td>
                <td className="p-2">{r.breakdown.github.toFixed(3)}</td>
                <td className="p-2">{r.breakdown.evidence.toFixed(3)}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
