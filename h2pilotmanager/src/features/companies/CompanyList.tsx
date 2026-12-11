import { useEffect, useState } from "react";
import type { Company } from "../../types/company";
import { deleteCompany, listCompanies } from "./companiesRepo";
import { CompanyForm } from "./CompanyForm";
import { CompanyItems } from "./CompanyItems";

type FormState = { mode: "create" } | { mode: "edit"; company: Company } | null;

export function CompanyList() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [formState, setFormState] = useState<FormState>(null);
  const [error, setError] = useState("");

  async function load() {
    try { setCompanies(await listCompanies()); setError(""); }
    catch (err) { setError(err instanceof Error ? err.message : "Não foi possível carregar empresas"); }
  }
  useEffect(() => { void load(); }, []);

  async function remove(company: Company) {
    if (!window.confirm(`Excluir "${company.name}"? Os vínculos com projetos também serão removidos.`)) return;
    setError("");
    try {
      await deleteCompany(company.id);
      setFormState((current) => current?.mode === "edit" && current.company.id === company.id ? null : current);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível excluir a empresa");
    }
  }

  return (
    <section className="grid gap-3">
      <button
        className="w-fit rounded bg-blue-600 px-4 py-2 text-white"
        onClick={() => setFormState((current) => current?.mode === "create" ? null : { mode: "create" })}
      >
        Nova empresa
      </button>
      {formState && (
        <CompanyForm
          key={formState.mode === "edit" ? formState.company.id : "new"}
          company={formState.mode === "edit" ? formState.company : undefined}
          onSaved={async () => { setFormState(null); await load(); }}
          onCancel={() => setFormState(null)}
        />
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <CompanyItems
        companies={companies}
        emptyMessage="Nenhuma empresa cadastrada."
        renderAction={(company) => (
          <div className="flex gap-3">
            <button className="text-blue-600" aria-label={`Editar ${company.name}`}
              onClick={() => setFormState({ mode: "edit", company })}>Editar</button>
            <button className="text-red-600" aria-label={`Excluir ${company.name}`}
              onClick={() => void remove(company)}>Excluir</button>
          </div>
        )}
      />
    </section>
  );
}
