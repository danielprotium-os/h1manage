import { useState } from "react";
import type { Activity, ActivityInput } from "../../types/activity";
import { ACTIVITY_STATUSES } from "../../types/enums";
import { createActivity, updateActivity } from "./activitiesRepo";

type Props = {
  projectId: string;
  activity?: Activity;
  onSaved: (activity: Activity) => void;
  onCancel?: () => void;
};

export function ActivityForm({ projectId, activity, onSaved, onCancel }: Props) {
  const [form, setForm] = useState<ActivityInput>({
    project_id: activity?.project_id ?? projectId,
    name: activity?.name ?? "",
    description: activity?.description ?? null,
    responsible: activity?.responsible ?? null,
    start_date: activity?.start_date ?? null,
    due_date: activity?.due_date ?? null,
    status: activity?.status ?? "não iniciada",
  });
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const saved = activity
        ? await updateActivity(activity.id, form)
        : await createActivity(form);
      if (!activity) {
        setForm({
          project_id: projectId,
          name: "",
          description: null,
          responsible: null,
          start_date: null,
          due_date: null,
          status: "não iniciada",
        });
      }
      onSaved(saved);
    } catch (err) { setError(err instanceof Error ? err.message : "Não foi possível salvar a atividade"); }
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded border p-4">
      {error && <p className="text-sm text-red-600">{error}</p>}
      <label>Nome *<input className="mt-1 w-full rounded border p-2" required value={form.name}
        onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
      <label>Descrição<textarea className="mt-1 w-full rounded border p-2" value={form.description ?? ""}
        onChange={(event) => setForm({ ...form, description: event.target.value || null })} /></label>
      <label>Responsável<input className="mt-1 w-full rounded border p-2" value={form.responsible ?? ""}
        onChange={(event) => setForm({ ...form, responsible: event.target.value || null })} /></label>
      <label>Status<select className="mt-1 w-full rounded border p-2" value={form.status}
        onChange={(event) => setForm({ ...form, status: event.target.value as ActivityInput["status"] })}>
        {ACTIVITY_STATUSES.map((value) => <option key={value}>{value}</option>)}
      </select></label>
      <div className="grid gap-3 md:grid-cols-2">
        <label>Data de início<input type="date" className="mt-1 w-full rounded border p-2" value={form.start_date ?? ""}
          onChange={(event) => setForm({ ...form, start_date: event.target.value || null })} /></label>
        <label>Prazo<input type="date" className="mt-1 w-full rounded border p-2" value={form.due_date ?? ""}
          onChange={(event) => setForm({ ...form, due_date: event.target.value || null })} /></label>
      </div>
      <div className="flex gap-2">
        <button className="rounded bg-blue-600 px-4 py-2 text-white" type="submit">
          {activity ? "Salvar alterações" : "Adicionar atividade"}
        </button>
        {onCancel && <button className="rounded border px-4 py-2" type="button" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}
