import { useEffect, useState } from "react";
import type { Project } from "../../types/project";
import type { Company } from "../../types/company";
import { CompanyForm } from "../companies/CompanyForm";
import { CompanyItems } from "../companies/CompanyItems";
import { listCompanies } from "../companies/companiesRepo";
import { linkCompanyToProject, listCompaniesForProject, unlinkCompanyFromProject } from "../companies/projectCompanies";
import { ActivityForm } from "../activities/ActivityForm";
import { ActivityList } from "../activities/ActivityList";
import { ProjectForm } from "./ProjectForm";

type Props = { project: Project; onUpdated: (project: Project) => void; onBack: () => void };

export function ProjectDetail({ project, onUpdated, onBack }: Props) {
  const [editing, setEditing] = useState(false);
  const [linkedCompanies, setLinkedCompanies] = useState<Company[]>([]);
  const [allCompanies, setAllCompanies] = useState<Company[]>([]);
  const [selectedCompany, setSelectedCompany] = useState("");
  const [activityRefresh, setActivityRefresh] = useState(0);
  const [error, setError] = useState("");

  async function loadCompanies() {
    try {
      setLinkedCompanies(await listCompaniesForProject(project.id));
      setAllCompanies(await listCompanies());
      setError("");
    } catch (err) { setError(err instanceof Error ? err.message : "Não foi possível carregar empresas"); }
  }

  useEffect(() => { void loadCompanies(); }, [project.id]);

  async function link() {
    if (!selectedCompany) return;
    try { await linkCompanyToProject(project.id, selectedCompany); setSelectedCompany(""); await loadCompanies(); }
    catch (err) { setError(err instanceof Error ? err.message : "Não foi possível vincular a empresa"); }
  }

  async function unlink(companyId: string) {
    try { await unlinkCompanyFromProject(project.id, companyId); await loadCompanies(); }
    catch (err) { setError(err instanceof Error ? err.message : "Não foi possível remover o vínculo"); }
  }

  return (
    <article className="grid gap-6">
      <button className="w-fit text-blue-600" onClick={onBack}>← Voltar</button>
      {editing ? (
        <ProjectForm project={project} onSaved={(saved) => { onUpdated(saved); setEditing(false); }} onCancel={() => setEditing(false)} />
      ) : (
        <header className="rounded border p-4">
          <div className="flex items-start justify-between">
            <div><h1 className="text-2xl font-bold">{project.name}</h1><p>{project.description ?? "Sem descrição"}</p></div>
            <button className="rounded border px-3 py-2" onClick={() => setEditing(true)}>Editar</button>
          </div>
          <p className="mt-2 text-sm text-gray-600">Status: {project.status} | Localização: {project.location ?? "Não informada"}</p>
        </header>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <section className="grid gap-3">
        <h2 className="text-xl font-semibold">Empresas vinculadas</h2>
        <div className="flex gap-2">
          <select className="flex-1 rounded border p-2" value={selectedCompany} onChange={(event) => setSelectedCompany(event.target.value)}>
            <option value="">Selecione uma empresa existente</option>
            {allCompanies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
          </select>
          <button className="rounded bg-blue-600 px-4 py-2 text-white" onClick={() => void link()}>Vincular</button>
        </div>
        <CompanyItems
          companies={linkedCompanies}
          emptyMessage="Nenhuma empresa vinculada."
          renderAction={(company) => (
            <button className="text-red-600" onClick={() => void unlink(company.id)}>Remover vínculo</button>
          )}
        />
        <details>
          <summary>Cadastrar nova empresa independente</summary>
          <CompanyForm onSaved={async () => { await loadCompanies(); }} />
        </details>
      </section>
      <section className="grid gap-3">
        <h2 className="text-xl font-semibold">Atividades</h2>
        <ActivityForm projectId={project.id} onSaved={() => setActivityRefresh((value) => value + 1)} />
        <ActivityList projectId={project.id} refreshKey={activityRefresh} />
      </section>
    </article>
  );
}
