import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Company } from "../../types/company";

vi.mock("../../lib/supabaseClient", () => ({
  supabase: { from: vi.fn() },
}));

import { supabase } from "../../lib/supabaseClient";
import { linkCompanyToProject, listCompaniesForProject } from "./projectCompanies";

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

type Link = { project_id: string; company_id: string };

function createLinkStore() {
  const links: Link[] = [];
  const upsert = vi.fn(async (link: Link, options: { onConflict: string }) => {
    if (options.onConflict === "project_id,company_id") {
      const existingIndex = links.findIndex(
        (existing) => existing.project_id === link.project_id && existing.company_id === link.company_id,
      );
      if (existingIndex === -1) links.push(link);
      else links[existingIndex] = link;
    } else {
      links.push(link);
    }
    return { error: null };
  });

  vi.mocked(supabase.from).mockImplementation(() => ({
    upsert,
    select: vi.fn(() => ({
      eq: vi.fn(async (_column: string, projectId: string) => ({
        data: links
          .filter((link) => link.project_id === projectId)
          .map((link) => ({ company: link.company_id === company.id ? company : null })),
        error: null,
      })),
    })),
  } as never));

  return { links, upsert };
}

describe("linkCompanyToProject", () => {
  const upsert = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    upsert.mockResolvedValue({ error: null });
    vi.mocked(supabase.from).mockReturnValue({ upsert } as never);
  });

  it("cria vínculo usando upsert e a chave composta como conflito", async () => {
    await expect(linkCompanyToProject("project-1", "company-1")).resolves.toBeUndefined();

    expect(supabase.from).toHaveBeenCalledWith("project_companies");
    expect(upsert).toHaveBeenCalledWith(
      { project_id: "project-1", company_id: "company-1" },
      { onConflict: "project_id,company_id" },
    );
  });

  it("propaga erros ao persistir o vínculo", async () => {
    upsert.mockResolvedValueOnce({ error: new Error("Falha ao vincular") });

    await expect(linkCompanyToProject("project-1", "company-1")).rejects.toThrow("Falha ao vincular");
  });

  it("não duplica a associação ao vincular a mesma empresa duas vezes", async () => {
    const { links, upsert: memoryUpsert } = createLinkStore();

    await linkCompanyToProject("project-1", company.id);
    await linkCompanyToProject("project-1", company.id);
    const linkedCompanies = await listCompaniesForProject("project-1");

    expect(memoryUpsert).toHaveBeenCalledTimes(2);
    expect(memoryUpsert).toHaveBeenNthCalledWith(
      1,
      { project_id: "project-1", company_id: company.id },
      { onConflict: "project_id,company_id" },
    );
    expect(links).toHaveLength(1);
    expect(linkedCompanies).toEqual([company]);
  });

  it("mostra a mesma empresa em dois projetos sem cadastrá-la novamente", async () => {
    const { links } = createLinkStore();

    await linkCompanyToProject("project-1", company.id);
    await linkCompanyToProject("project-2", company.id);
    const firstProjectCompanies = await listCompaniesForProject("project-1");
    const secondProjectCompanies = await listCompaniesForProject("project-2");

    expect(firstProjectCompanies).toEqual([company]);
    expect(secondProjectCompanies).toEqual([company]);
    expect(links).toEqual([
      { project_id: "project-1", company_id: company.id },
      { project_id: "project-2", company_id: company.id },
    ]);
    expect(supabase.from).not.toHaveBeenCalledWith("companies");
  });
});
