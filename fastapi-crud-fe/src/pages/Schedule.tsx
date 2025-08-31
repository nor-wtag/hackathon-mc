import ScheduleProposeForm from "../components/ScheduleProposeForm";

export default function SchedulePage() {
  return (
    <div className="max-w-3xl mx-auto p-4 grid gap-6">
      <h1 className="text-xl font-semibold">Propose Interview Slots</h1>
      <ScheduleProposeForm />
    </div>
  );
}
