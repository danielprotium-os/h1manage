import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Company, CompanyInput } from "../../types/company";

vi.mock("../../lib/supabaseClient", () => ({
  supabase: { from: vi.fn() },
}));

import { supabase } from "../../lib/supabaseClient";
import { createCompany, deleteCompany, getCompanyById, listCompanies, updateCompany } from "./companiesRepo";

const company: Company = {
  id: "company-1",
  name: "Transportadora",
  category: null,
  contact_name: null,
  email: null,
  phone: null,
  notes: null,
  created_at: "2026-12-10T00:00:00.000Z",
};

function createQuery(response: { data: unknown; error: Error | null }) {
  const query = {
    insert: vi.fn(() => query),
    select: vi.fn(() => query),
    single: vi.fn(async () => response),
    order: vi.fn(() => query),
    eq: vi.fn(() => query),
    maybeSingle: vi.fn(async () => response),
    update: vi.fn(() => query),
    delete: vi.fn(() => query),
    then: (resolve: (value: typeof response) => unknown, reject: (reason: unknown) => unknown) =>
      Promise.resolve(response).then(resolve, reject),
  };
  return query;
}

describe("companiesRepo", () => {
  let query: ReturnType<typeof createQuery>;

  beforeEach(() => {
    vi.clearAllMocks();
    query = createQuery({ data: company, error: null });
    vi.mocked(supabase.from).mockReturnValue(query as never);
  });

  it("cria empresa com os dados informados", async () => {
    const input: CompanyInput = {
      name: company.name,
      category: company.category,
      contact_name: company.contact_name,
      email: company.email,
      phone: company.phone,
      notes: company.notes,
    };

    await expect(createCompany(input)).resolves.toEqual(company);
    expect(supabase.from).toHaveBeenCalledWith("companies");
    expect(query.insert).toHaveBeenCalledWith(input);
    expect(query.select).toHaveBeenCalled();
    expect(query.single).toHaveBeenCalled();
  });

  it("valida nome obrigatório antes de enviar ao banco", async () => {
    const input: CompanyInput = {
      name: " ",
      category: null,
      contact_name: null,
      email: null,
      phone: null,
      notes: null,
    };

    await expect(createCompany(input)).rejects.toThrow("O nome da empresa é obrigatório");
    expect(supabase.from).not.toHaveBeenCalled();
  });

  it("cria uma empresa e a encontra na listagem", async () => {
    const createdCompany = { ...company, name: "Empresa recém-criada" };
    const createResultQuery = createQuery({ data: createdCompany, error: null });
    const listResultQuery = createQuery({ data: [createdCompany], error: null });
    vi.mocked(supabase.from)
      .mockReturnValueOnce(createResultQuery as never)
      .mockReturnValueOnce(listResultQuery as never);

    const created = await createCompany({
      name: createdCompany.name,
      category: createdCompany.category,
      contact_name: createdCompany.contact_name,
      email: createdCompany.email,
      phone: createdCompany.phone,
      notes: createdCompany.notes,
    });
    const companies = await listCompanies();

    expect(companies).toContainEqual(created);
    expect(supabase.from).toHaveBeenNthCalledWith(1, "companies");
    expect(supabase.from).toHaveBeenNthCalledWith(2, "companies");
  });

  it("lista empresas em ordem alfabética", async () => {
    query = createQuery({ data: [company], error: null });
    vi.mocked(supabase.from).mockReturnValue(query as never);

    await expect(listCompanies()).resolves.toEqual([company]);
    expect(query.select).toHaveBeenCalledWith("*");
    expect(query.order).toHaveBeenCalledWith("name");
  });

  it("retorna null quando não encontra empresa pelo id", async () => {
    query = createQuery({ data: null, error: null });
    vi.mocked(supabase.from).mockReturnValue(query as never);

    await expect(getCompanyById("missing-id")).resolves.toBeNull();
    expect(query.eq).toHaveBeenCalledWith("id", "missing-id");
    expect(query.maybeSingle).toHaveBeenCalled();
  });

  it("atualiza empresa pelo id e propaga falhas do banco", async () => {
    const changes: Partial<CompanyInput> = { name: "Transportadora atualizada" };
    query = createQuery({ data: null, error: new Error("Falha ao atualizar") });
    vi.mocked(supabase.from).mockReturnValue(query as never);

    await expect(updateCompany(company.id, changes)).rejects.toThrow("Falha ao atualizar");
    expect(query.update).toHaveBeenCalledWith(changes);
    expect(query.eq).toHaveBeenCalledWith("id", company.id);
    expect(query.select).toHaveBeenCalled();
    expect(query.single).toHaveBeenCalled();
  });

  it("exclui empresa pelo id e propaga falhas do banco", async () => {
    query = createQuery({ data: null, error: null });
    vi.mocked(supabase.from).mockReturnValue(query as never);

    await expect(deleteCompany(company.id)).resolves.toBeUndefined();
    expect(supabase.from).toHaveBeenCalledWith("companies");
    expect(query.delete).toHaveBeenCalled();
    expect(query.eq).toHaveBeenCalledWith("id", company.id);
  });
});
