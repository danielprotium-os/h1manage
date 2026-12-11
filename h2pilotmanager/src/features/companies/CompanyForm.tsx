import { useState } from "react";
import type { Company, CompanyInput } from "../../types/company";
import { COMPANY_CATEGORIES } from "../../types/enums";
import { createCompany, updateCompany } from "./companiesRepo";

type Props = {
  company?: Company;
  onSaved: (company: Company) => void | Promise<void>;
  onCancel?: () => void;
};

export function CompanyForm({ company, onSaved, onCancel }: Props) {
  const [form, setForm] = useState<CompanyInput>({
    name: company?.name ?? "", category: company?.category ?? null, contact_name: company?.contact_name ?? null,
    email: company?.email ?? null, phone: company?.phone ?? null, notes: company?.notes ?? null,
  });
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try { await onSaved(company ? await updateCompany(company.id, form) : await createCompany(form)); }
    catch (err) { setError(err instanceof Error ? err.message : "Não foi possível salvar a empresa"); }
  }

  return (
    <form onSubmit={submit} className="grid gap-3 rounded border p-4">
      {error && <p className="text-sm text-red-600">{error}</p>}
      <label>Nome *<input className="mt-1 w-full rounded border p-2" required value={form.name}
        onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
      <label>Categoria<select className="mt-1 w-full rounded border p-2" value={form.category ?? ""}
        onChange={(event) => setForm({ ...form, category: event.target.value || null })}>
        <option value="">Selecione</option>{COMPANY_CATEGORIES.map((value) => <option key={value}>{value}</option>)}
      </select></label>
      <label>Nome do contato<input className="mt-1 w-full rounded border p-2" value={form.contact_name ?? ""}
        onChange={(event) => setForm({ ...form, contact_name: event.target.value || null })} /></label>
      <label>E-mail<input type="email" className="mt-1 w-full rounded border p-2" value={form.email ?? ""}
        onChange={(event) => setForm({ ...form, email: event.target.value || null })} /></label>
      <label>Telefone<input className="mt-1 w-full rounded border p-2" value={form.phone ?? ""}
        onChange={(event) => setForm({ ...form, phone: event.target.value || null })} /></label>
      <label>Observações<textarea className="mt-1 w-full rounded border p-2" value={form.notes ?? ""}
        onChange={(event) => setForm({ ...form, notes: event.target.value || null })} /></label>
      <div className="flex gap-2">
        <button className="rounded bg-blue-600 px-4 py-2 text-white" type="submit">Salvar empresa</button>
        {onCancel && <button className="rounded border px-4 py-2" type="button" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}
