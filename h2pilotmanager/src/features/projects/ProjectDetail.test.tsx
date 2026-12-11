import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Activity } from "../../types/activity";
import type { Company } from "../../types/company";
import type { Project } from "../../types/project";

vi.mock("../companies/companiesRepo", () => ({
  createCompany: vi.fn(),
  listCompanies: vi.fn(),
  updateCompany: vi.fn(),
}));

vi.mock("../companies/projectCompanies", () => ({
  linkCompanyToProject: vi.fn(),
  listCompaniesForProject: vi.fn(),
  unlinkCompanyFromProject: vi.fn(),
}));

vi.mock("../activities/activitiesRepo", () => ({
  createActivity: vi.fn(),
  deleteActivity: vi.fn(),
  listActivitiesByProject: vi.fn(),
  updateActivityStatus: vi.fn(),
}));

vi.mock("./ProjectForm", () => ({
  ProjectForm: () => null,
}));

import { listCompanies } from "../companies/companiesRepo";
import { listCompaniesForProject } from "../companies/projectCompanies";
import { listActivitiesByProject } from "../activities/activitiesRepo";
import { ProjectDetail } from "./ProjectDetail";

const project: Project = {
  id: "project-1",
  name: "Projeto piloto",
  description: "Projeto demonstrativo",
  mobility_type: "ônibus",
  location: "São Paulo",
  start_date: "2026-12-01",
  expected_end_date: "2027-06-01",
  status: "ativo",
  created_at: "2026-12-01T00:00:00.000Z",
};

const company: Company = {
  id: "company-1",
  name: "Transportadora",
  category: "transportadora",
  contact_name: null,
  email: null,
  phone: null,
  notes: null,
  created_at: "2026-12-01T00:00:00.000Z",
};

const activity: Activity = {
  id: "activity-1",
  project_id: project.id,
  name: "Instalar estação",
  description: null,
  responsible: null,
  start_date: null,
  due_date: null,
  status: "não iniciada",
  created_at: "2026-12-01T00:00:00.000Z",
};

describe("ProjectDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listCompaniesForProject).mockResolvedValue([company]);
    vi.mocked(listCompanies).mockResolvedValue([company]);
    vi.mocked(listActivitiesByProject).mockResolvedValue([activity]);
  });

  it("apresenta os dados do projeto, empresas vinculadas e atividades", async () => {
    render(<ProjectDetail project={project} onUpdated={vi.fn()} onBack={vi.fn()} />);

    expect(await screen.findByRole("heading", { name: project.name, level: 1 })).toBeTruthy();
    expect(screen.getByText("Projeto demonstrativo")).toBeTruthy();
    expect(screen.getByText(`Status: ${project.status} | Localização: ${project.location}`)).toBeTruthy();
    expect((await screen.findAllByText(company.name)).length).toBeGreaterThan(0);
    expect((await screen.findAllByText("transportadora")).length).toBeGreaterThan(0);
    expect(await screen.findByText(activity.name)).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Empresas vinculadas" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Atividades" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Remover vínculo" })).toBeTruthy();

    await waitFor(() => {
      expect(listCompaniesForProject).toHaveBeenCalledWith(project.id);
      expect(listCompanies).toHaveBeenCalled();
      expect(listActivitiesByProject).toHaveBeenCalledWith(project.id, undefined);
    });
  });

  it("abre um projeto recém-criado com listas vazias e sem erro", async () => {
    const newProject = { ...project, id: "project-new", name: "Projeto recém-criado" };
    vi.mocked(listCompaniesForProject).mockResolvedValueOnce([]);
    vi.mocked(listCompanies).mockResolvedValueOnce([]);
    vi.mocked(listActivitiesByProject).mockResolvedValueOnce([]);

    render(<ProjectDetail project={newProject} onUpdated={vi.fn()} onBack={vi.fn()} />);

    expect(await screen.findByRole("heading", { name: newProject.name, level: 1 })).toBeTruthy();
    expect(await screen.findByText("Nenhuma empresa vinculada.")).toBeTruthy();
    expect(await screen.findByText("Nenhuma atividade encontrada.")).toBeTruthy();
    expect(screen.queryByText(/Não foi possível|Falha ao carregar/)).toBeNull();
    expect(listCompaniesForProject).toHaveBeenCalledWith(newProject.id);
    expect(listActivitiesByProject).toHaveBeenCalledWith(newProject.id, undefined);
  });
});
