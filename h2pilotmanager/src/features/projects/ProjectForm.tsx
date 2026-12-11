import { useState } from "react";
import type { Project, ProjectInput } from "../../types/project";
import { MOBILITY_TYPES, PROJECT_STATUSES } from "../../types/enums";
import { createProject, updateProject } from "./projectsRepo";

type Props = { project?: Project; onSaved: (project: Project) => void; onCancel?: () => void };

export function ProjectForm({ project, onSaved, onCancel }: Props) {
  const [form, setForm] = useState<ProjectInput>({
    name: project?.name ?? "",
    description: project?.description ?? null,
    mobility_type: project?.mobility_type ?? null,
    location: project?.location ?? null,
    start_date: project?.start_date ?? null,
    expected_end_date: project?.expected_end_date ?? null,
    status: project?.status ?? "ativo",
  });
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const saved = project ? await updateProject(project.id, form) : await createProject(form);
      onSaved(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar o projeto");
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded border p-4">
      {error && <p className="text-sm text-red-600">{error}</p>}
      <label>Nome *
        <input className="mt-1 w-full rounded border p-2" required value={form.name}
          onChange={(event) => setForm({ ...form, name: event.target.value })} />
      </label>
      <label>Descrição
        <textarea className="mt-1 w-full rounded border p-2" value={form.description ?? ""}
          onChange={(event) => setForm({ ...form, description: event.target.value || null })} />
      </label>
      <div className="grid gap-3 md:grid-cols-2">
        <label>Tipo de mobilidade
          <select className="mt-1 w-full rounded border p-2" value={form.mobility_type ?? ""}
            onChange={(event) => setForm({ ...form, mobility_type: event.target.value || null })}>
            <option value="">Selecione</option>{MOBILITY_TYPES.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label>Status
          <select className="mt-1 w-full rounded border p-2" value={form.status}
            onChange={(event) => setForm({ ...form, status: event.target.value as ProjectInput["status"] })}>
            {PROJECT_STATUSES.map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
      </div>
      <label>Localização
        <input className="mt-1 w-full rounded border p-2" value={form.location ?? ""}
          onChange={(event) => setForm({ ...form, location: event.target.value || null })} />
      </label>
      <div className="grid gap-3 md:grid-cols-2">
        <label>Data de início
          <input type="date" className="mt-1 w-full rounded border p-2" value={form.start_date ?? ""}
            onChange={(event) => setForm({ ...form, start_date: event.target.value || null })} />
        </label>
        <label>Previsão de conclusão
          <input type="date" className="mt-1 w-full rounded border p-2" value={form.expected_end_date ?? ""}
            onChange={(event) => setForm({ ...form, expected_end_date: event.target.value || null })} />
        </label>
      </div>
      <div className="flex gap-2">
        <button className="rounded bg-blue-600 px-4 py-2 text-white" type="submit">Salvar</button>
        {onCancel && <button className="rounded border px-4 py-2" type="button" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}
