import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "../../types/project";

vi.mock("./projectsRepo", () => ({
  deleteProject: vi.fn(),
  listProjects: vi.fn(),
}));

import { deleteProject, listProjects } from "./projectsRepo";
import { ProjectList } from "./ProjectList";

const project: Project = {
  id: "project-1",
  name: "Piloto Rio",
  description: null,
  mobility_type: null,
  location: null,
  start_date: null,
  expected_end_date: null,
  status: "ativo",
  created_at: "2026-12-10T00:00:00.000Z",
};

describe("ProjectList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listProjects).mockResolvedValue([project]);
    vi.mocked(deleteProject).mockResolvedValue(undefined);
  });

  it("carrega os projetos e chama o callback ao abrir um item", async () => {
    const onOpen = vi.fn();
    const onCreate = vi.fn();

    render(<ProjectList onOpen={onOpen} onCreate={onCreate} />);

    expect(await screen.findByText("Piloto Rio")).toBeTruthy();
    expect(screen.getByText("ativo")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Buscar projeto" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Piloto Rio/ }));
    expect(onOpen).toHaveBeenCalledWith(project);
    expect(listProjects).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Novo projeto" }));
    expect(onCreate).toHaveBeenCalledTimes(1);
  });

  it("mostra estado vazio quando não há projetos", async () => {
    vi.mocked(listProjects).mockResolvedValueOnce([]);

    render(<ProjectList onOpen={vi.fn()} onCreate={vi.fn()} />);

    expect(await screen.findByText("Nenhum projeto encontrado.")).toBeTruthy();
  });

  it("mostra erro quando não consegue carregar projetos", async () => {
    vi.mocked(listProjects).mockRejectedValueOnce(new Error("Falha ao carregar"));

    render(<ProjectList onOpen={vi.fn()} onCreate={vi.fn()} />);

    expect(await screen.findByText("Falha ao carregar")).toBeTruthy();
  });

  it("confirma que vínculos e atividades serão removidos antes de excluir", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(listProjects)
      .mockResolvedValueOnce([project])
      .mockResolvedValueOnce([]);

    render(<ProjectList onOpen={vi.fn()} onCreate={vi.fn()} />);
    expect(await screen.findByText(project.name)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));

    expect(confirm).toHaveBeenCalledWith(
      `Excluir "${project.name}"?\nEsta ação removerá também os vínculos com empresas e todas as atividades deste projeto.`,
    );
    await waitFor(() => expect(deleteProject).toHaveBeenCalledWith(project.id));
    expect(await screen.findByText("Nenhum projeto encontrado.")).toBeTruthy();
    confirm.mockRestore();
  });

  it("não exclui o projeto quando a confirmação é cancelada", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);

    render(<ProjectList onOpen={vi.fn()} onCreate={vi.fn()} />);
    expect(await screen.findByText(project.name)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));

    expect(confirm).toHaveBeenCalled();
    expect(deleteProject).not.toHaveBeenCalled();
    expect(screen.getByText(project.name)).toBeTruthy();
    confirm.mockRestore();
  });
});
