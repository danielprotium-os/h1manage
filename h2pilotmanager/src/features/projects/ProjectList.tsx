import { useEffect, useMemo, useState } from "react";
import type { Project } from "../../types/project";
import { deleteProject, listProjects } from "./projectsRepo";

type Props = { onOpen: (project: Project) => void; onCreate: () => void; refreshKey?: number };

export function filterProjectsByName(projects: Project[], search: string): Project[] {
  const normalized = search.trim().toLocaleLowerCase("pt-BR");
  return normalized ? projects.filter((project) => project.name.toLocaleLowerCase("pt-BR").includes(normalized)) : projects;
}

export function ProjectList({ onOpen, onCreate, refreshKey = 0 }: Props) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try { setProjects(await listProjects()); setError(""); }
    catch (err) { setError(err instanceof Error ? err.message : "Não foi possível carregar projetos"); }
  }

  useEffect(() => { void load(); }, [refreshKey]);
  const filtered = useMemo(() => filterProjectsByName(projects, search), [projects, search]);

  async function remove(project: Project) {
    const confirmed = window.confirm(
      `Excluir "${project.name}"?\nEsta ação removerá também os vínculos com empresas e todas as atividades deste projeto.`
    );
    if (!confirmed) return;
    try { await deleteProject(project.id); await load(); }
    catch (err) { setError(err instanceof Error ? err.message : "Não foi possível excluir o projeto"); }
  }

  return (
    <section className="grid gap-3">
      <div className="flex gap-2">
        <input aria-label="Buscar projeto" className="w-full rounded border p-2" placeholder="Buscar por nome"
          value={search} onChange={(event) => setSearch(event.target.value)} />
        <button className="rounded bg-blue-600 px-4 py-2 text-white" onClick={onCreate}>Novo projeto</button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {filtered.length === 0 ? <p>Nenhum projeto encontrado.</p> : (
        <div className="grid gap-2">{filtered.map((project) => (
          <article key={project.id} className="flex items-center justify-between rounded border p-3">
            <button className="text-left" onClick={() => onOpen(project)}>
              <strong>{project.name}</strong><span className="ml-2 text-sm text-gray-500">{project.status}</span>
            </button>
            <button className="text-red-600" onClick={() => void remove(project)}>Excluir</button>
          </article>
        ))}</div>
      )}
    </section>
  );
}
