import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Company } from "../../types/company";

vi.mock("./companiesRepo", () => ({
  createCompany: vi.fn(),
  deleteCompany: vi.fn(),
  listCompanies: vi.fn(),
  updateCompany: vi.fn(),
}));

import { createCompany, deleteCompany, listCompanies, updateCompany } from "./companiesRepo";
import { CompanyList } from "./CompanyList";

const company: Company = {
  id: "company-1",
  name: "Transportadora",
  category: "transportadora",
  contact_name: null,
  email: null,
  phone: null,
  notes: null,
  created_at: "2026-12-10T00:00:00.000Z",
};

const newCompany: Company = {
  ...company,
  id: "company-2",
  name: "Nova empresa",
  category: null,
};

describe("CompanyList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listCompanies).mockResolvedValue([company]);
    vi.mocked(createCompany).mockResolvedValue(newCompany);
    vi.mocked(updateCompany).mockResolvedValue(newCompany);
    vi.mocked(deleteCompany).mockResolvedValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("carrega empresas e atualiza a listagem após cadastro", async () => {
    vi.mocked(listCompanies)
      .mockResolvedValueOnce([company])
      .mockResolvedValueOnce([company, newCompany]);

    render(<CompanyList />);

    expect(await screen.findByText("Transportadora")).toBeTruthy();
    expect(screen.getByText("transportadora")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Nova empresa" }));
    fireEvent.change(screen.getByLabelText(/^Nome \*/), { target: { value: newCompany.name } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar empresa" }));

    expect(await screen.findByText("Nova empresa")).toBeTruthy();
    expect(createCompany).toHaveBeenCalledWith({
      name: newCompany.name,
      category: null,
      contact_name: null,
      email: null,
      phone: null,
      notes: null,
    });
    expect(listCompanies).toHaveBeenCalledTimes(2);
    expect(screen.queryByLabelText(/^Nome \*/)).toBeNull();
  });

  it("mostra estado vazio quando não há empresas", async () => {
    vi.mocked(listCompanies).mockResolvedValueOnce([]);

    render(<CompanyList />);

    expect(await screen.findByText("Nenhuma empresa cadastrada.")).toBeTruthy();
  });

  it("exibe erros ao carregar empresas", async () => {
    vi.mocked(listCompanies).mockRejectedValueOnce(new Error("Falha ao carregar"));

    render(<CompanyList />);

    expect(await screen.findByText("Falha ao carregar")).toBeTruthy();
  });

  it("permite editar uma empresa e atualiza a listagem", async () => {
    const updatedCompany = { ...company, name: "Transportadora atualizada" };
    vi.mocked(listCompanies)
      .mockResolvedValueOnce([company])
      .mockResolvedValueOnce([updatedCompany]);
    vi.mocked(updateCompany).mockResolvedValue(updatedCompany);

    render(<CompanyList />);

    fireEvent.click(await screen.findByRole("button", { name: "Editar Transportadora" }));
    fireEvent.change(screen.getByLabelText(/^Nome \*/), { target: { value: updatedCompany.name } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar empresa" }));

    expect(await screen.findByText("Transportadora atualizada")).toBeTruthy();
    expect(updateCompany).toHaveBeenCalledWith(company.id, {
      name: updatedCompany.name,
      category: company.category,
      contact_name: company.contact_name,
      email: company.email,
      phone: company.phone,
      notes: company.notes,
    });
    expect(listCompanies).toHaveBeenCalledTimes(2);
  });

  it("confirma exclusão de empresa e atualiza a listagem", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(listCompanies)
      .mockResolvedValueOnce([company])
      .mockResolvedValueOnce([]);

    render(<CompanyList />);

    fireEvent.click(await screen.findByRole("button", { name: "Excluir Transportadora" }));

    expect(deleteCompany).toHaveBeenCalledWith(company.id);
    expect(await screen.findByText("Nenhuma empresa cadastrada.")).toBeTruthy();
    expect(listCompanies).toHaveBeenCalledTimes(2);
  });
});
