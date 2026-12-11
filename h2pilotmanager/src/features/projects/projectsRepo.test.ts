import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Project, ProjectInput } from "../../types/project";

vi.mock("../../lib/supabaseClient", () => ({
  supabase: { from: vi.fn() },
}));

import { supabase } from "../../lib/supabaseClient";
import { createProject, deleteProject, getProjectById, listProjects, updateProject } from "./projectsRepo";

const project: Project = {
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

describe("projectsRepo", () => {
  let query: ReturnType<typeof createQuery>;

  beforeEach(() => {
    vi.clearAllMocks();
    query = createQuery({ data: project, error: null });
    vi.mocked(supabase.from).mockReturnValue(query as never);
  });

  it("cria projeto e propaga o resultado", async () => {
    const input: ProjectInput = {
      name: project.name,
      description: project.description,
      mobility_type: project.mobility_type,
      location: project.location,
      start_date: project.start_date,
      expected_end_date: project.expected_end_date,
      status: project.status,
    };

    await expect(createProject(input)).resolves.toEqual(project);
    expect(supabase.from).toHaveBeenCalledWith("projects");
    expect(query.insert).toHaveBeenCalledWith(input);
    expect(query.select).toHaveBeenCalled();
    expect(query.single).toHaveBeenCalled();
  });

  it("valida nome obrigatório antes de enviar ao banco", async () => {
    const input: ProjectInput = {
      name: " ",
      description: null,
      mobility_type: null,
      location: null,
      start_date: null,
      expected_end_date: null,
      status: "ativo",
    };

    await expect(createProject(input)).rejects.toThrow("O nome do projeto é obrigatório");
    expect(supabase.from).not.toHaveBeenCalled();
  });

  it("cria um projeto e o encontra na listagem", async () => {
    const createdProject = { ...project, name: "Projeto recém-criado" };
    const createResultQuery = createQuery({ data: createdProject, error: null });
    const listResultQuery = createQuery({ data: [createdProject], error: null });
    vi.mocked(supabase.from)
      .mockReturnValueOnce(createResultQuery as never)
      .mockReturnValueOnce(listResultQuery as never);

    const created = await createProject({
      name: createdProject.name,
      description: createdProject.description,
      mobility_type: createdProject.mobility_type,
      location: createdProject.location,
      start_date: createdProject.start_date,
      expected_end_date: createdProject.expected_end_date,
      status: createdProject.status,
    });
    const projects = await listProjects();

    expect(projects).toContainEqual(created);
    expect(supabase.from).toHaveBeenNthCalledWith(1, "projects");
    expect(supabase.from).toHaveBeenNthCalledWith(2, "projects");
  });

  it("lista projetos do mais recente para o mais antigo", async () => {
    query = createQuery({ data: [project], error: null });
    vi.mocked(supabase.from).mockReturnValue(query as never);

    await expect(listProjects()).resolves.toEqual([project]);
    expect(query.select).toHaveBeenCalledWith("*");
    expect(query.order).toHaveBeenCalledWith("created_at", { ascending: false });
  });

  it("retorna null quando não encontra projeto pelo id", async () => {
    query = createQuery({ data: null, error: null });
    vi.mocked(supabase.from).mockReturnValue(query as never);

    await expect(getProjectById("missing-id")).resolves.toBeNull();
    expect(query.eq).toHaveBeenCalledWith("id", "missing-id");
    expect(query.maybeSingle).toHaveBeenCalled();
  });

  it("atualiza o projeto pelo id", async () => {
    const changes: Partial<ProjectInput> = { name: "Projeto atualizado" };

    await expect(updateProject(project.id, changes)).resolves.toEqual(project);
    expect(query.update).toHaveBeenCalledWith(changes);
    expect(query.eq).toHaveBeenCalledWith("id", project.id);
    expect(query.single).toHaveBeenCalled();
  });

  it("exclui o projeto pelo id e propaga falhas do banco", async () => {
    query = createQuery({ data: null, error: new Error("Falha ao excluir") });
    vi.mocked(supabase.from).mockReturnValue(query as never);

    await expect(deleteProject(project.id)).rejects.toThrow("Falha ao excluir");
    expect(query.delete).toHaveBeenCalled();
    expect(query.eq).toHaveBeenCalledWith("id", project.id);
  });
});
