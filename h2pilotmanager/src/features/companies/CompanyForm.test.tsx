import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Company, CompanyInput } from "../../types/company";

vi.mock("./companiesRepo", () => ({
  createCompany: vi.fn(),
  updateCompany: vi.fn(),
}));

import { createCompany, updateCompany } from "./companiesRepo";
import { CompanyForm } from "./CompanyForm";

const company: Company = {
  id: "company-1",
  name: "Transportadora",
  category: "transportadora",
  contact_name: "Ana Silva",
  email: "ana@example.com",
  phone: "11999999999",
  notes: "Parceira piloto",
  created_at: "2026-12-10T00:00:00.000Z",
};

describe("CompanyForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createCompany).mockResolvedValue(company);
    vi.mocked(updateCompany).mockResolvedValue(company);
  });

  it("cria empresa com os valores preenchidos e notifica ao salvar", async () => {
    const savedCompany = { ...company, name: "Nova empresa", category: "fornecedor de hidrogênio" };
    vi.mocked(createCompany).mockResolvedValue(savedCompany);
    const onSaved = vi.fn();
    const input: CompanyInput = {
      name: savedCompany.name,
      category: savedCompany.category,
      contact_name: null,
      email: null,
      phone: null,
      notes: null,
    };

    render(<CompanyForm onSaved={onSaved} />);
    fireEvent.change(screen.getByLabelText(/^Nome \*/), { target: { value: input.name } });
    fireEvent.change(screen.getByLabelText("Categoria"), { target: { value: input.category } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar empresa" }));

    await waitFor(() => {
      expect(createCompany).toHaveBeenCalledWith(input);
      expect(onSaved).toHaveBeenCalledWith(savedCompany);
    });
    expect(updateCompany).not.toHaveBeenCalled();
  });

  it("preenche e atualiza uma empresa existente", async () => {
    const updatedCompany = { ...company, name: "Transportadora atualizada" };
    vi.mocked(updateCompany).mockResolvedValue(updatedCompany);
    const onSaved = vi.fn();
    const input: CompanyInput = {
      name: updatedCompany.name,
      category: company.category,
      contact_name: company.contact_name,
      email: company.email,
      phone: company.phone,
      notes: company.notes,
    };

    render(<CompanyForm company={company} onSaved={onSaved} />);
    expect(screen.getByDisplayValue(company.name)).toBeTruthy();
    expect(screen.getByDisplayValue("ana@example.com")).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/^Nome \*/), { target: { value: input.name } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar empresa" }));

    await waitFor(() => {
      expect(updateCompany).toHaveBeenCalledWith(company.id, input);
      expect(onSaved).toHaveBeenCalledWith(updatedCompany);
    });
    expect(createCompany).not.toHaveBeenCalled();
  });

  it("mostra falha ao salvar sem notificar sucesso", async () => {
    vi.mocked(createCompany).mockRejectedValueOnce(new Error("Falha ao salvar"));
    const onSaved = vi.fn();

    render(<CompanyForm onSaved={onSaved} />);
    fireEvent.change(screen.getByLabelText(/^Nome \*/), { target: { value: "Nova empresa" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar empresa" }));

    expect(await screen.findByText("Falha ao salvar")).toBeTruthy();
    expect(onSaved).not.toHaveBeenCalled();
  });
});
