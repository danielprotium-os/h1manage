import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Project, ProjectInput } from "../../types/project";

vi.mock("./projectsRepo", () => ({
  createProject: vi.fn(),
  updateProject: vi.fn(),
}));

import { createProject, updateProject } from "./projectsRepo";
import { ProjectForm } from "./ProjectForm";

const savedProject: Project = {
  id: "project-1",
  name: "Projeto piloto",
  description: null,
  mobility_type: null,
  location: null,
  start_date: null,
  expected_end_date: null,
  status: "ativo",
  created_at: "2026-12-10T00:00:00.000Z",
};

describe("ProjectForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createProject).mockResolvedValue(savedProject);
    vi.mocked(updateProject).mockResolvedValue(savedProject);
  });

  it("cria projeto com os valores do formulário e notifica ao salvar", async () => {
    const onSaved = vi.fn();
    const input: ProjectInput = {
      name: "Projeto criado",
      description: null,
      mobility_type: null,
      location: null,
      start_date: null,
      expected_end_date: null,
      status: "ativo",
    };

    render(<ProjectForm onSaved={onSaved} />);
    fireEvent.change(screen.getByLabelText(/Nome/), { target: { value: input.name } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(createProject).toHaveBeenCalledWith(input);
      expect(onSaved).toHaveBeenCalledWith(savedProject);
    });
    expect(updateProject).not.toHaveBeenCalled();
  });

  it("preenche os dados existentes e atualiza o projeto", async () => {
    const existingProject: Project = {
      ...savedProject,
      name: "Projeto existente",
      location: "Santos",
      status: "concluído",
    };
    const updatedProject = { ...existingProject, name: "Projeto atualizado", location: null };
    vi.mocked(updateProject).mockResolvedValue(updatedProject);
    const onSaved = vi.fn();
    const input: ProjectInput = {
      name: updatedProject.name,
      description: existingProject.description,
      mobility_type: existingProject.mobility_type,
      location: null,
      start_date: existingProject.start_date,
      expected_end_date: existingProject.expected_end_date,
      status: existingProject.status,
    };

    render(<ProjectForm project={existingProject} onSaved={onSaved} />);
    expect(screen.getByDisplayValue(existingProject.name)).toBeTruthy();
    expect(screen.getByDisplayValue("concluído")).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/Nome/), { target: { value: input.name } });
    fireEvent.change(screen.getByLabelText("Localização"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(updateProject).toHaveBeenCalledWith(existingProject.id, input);
      expect(onSaved).toHaveBeenCalledWith(updatedProject);
    });
    expect(createProject).not.toHaveBeenCalled();
  });

  it("mostra o erro retornado ao salvar sem notificar sucesso", async () => {
    vi.mocked(createProject).mockRejectedValueOnce(new Error("Falha ao salvar"));
    const onSaved = vi.fn();

    render(<ProjectForm onSaved={onSaved} />);
    fireEvent.change(screen.getByLabelText(/Nome/), { target: { value: "Projeto criado" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(await screen.findByText("Falha ao salvar")).toBeTruthy();
    expect(onSaved).not.toHaveBeenCalled();
  });
});
