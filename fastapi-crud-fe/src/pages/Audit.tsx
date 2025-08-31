import JDAnalyzerForm from "../components/JDAnalyzerForm";

export default function AuditPage() {
  return (
    <div className="max-w-3xl mx-auto p-4 grid gap-6">
      <h1 className="text-xl font-semibold">Bias & Language Audit</h1>
      <JDAnalyzerForm />
    </div>
  );
}
