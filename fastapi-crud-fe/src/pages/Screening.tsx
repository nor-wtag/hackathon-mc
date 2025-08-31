import ScreeningPanel from "../components/ScreeningPanel";

export default function ScreeningPage() {
  return (
    <div className="max-w-5xl mx-auto p-4 grid gap-6">
      <h1 className="text-xl font-semibold">Screening Interview</h1>
      <ScreeningPanel />
    </div>
  );
}
