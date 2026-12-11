import { describe, expect, it, vi } from "vitest";
import type { Project } from "../../types/project";

vi.mock("./projectsRepo", () => ({
  deleteProject: vi.fn(),
  listProjects: vi.fn(),
}));

import { filterProjectsByName } from "./ProjectList";

const projects: Project[] = [
  {
    id: "1",
    name: "Piloto Rio",
    description: null,
    mobility_type: null,
    location: null,
    start_date: null,
    expected_end_date: null,
    status: "ativo",
    created_at: "2026-12-10T00:00:00.000Z",
  },
  {
    id: "2",
    name: "Ônibus Verde",
    description: null,
    mobility_type: null,
    location: null,
    start_date: null,
    expected_end_date: null,
    status: "ativo",
    created_at: "2026-12-09T00:00:00.000Z",
  },
];

describe("filterProjectsByName", () => {
  it("filtra por trecho do nome ignorando maiúsculas e espaços externos", () => {
    expect(filterProjectsByName(projects, "  RIO ")).toEqual([projects[0]]);
  });

  it("filtra nomes com acentos sem diferenciar maiúsculas", () => {
    expect(filterProjectsByName(projects, "ônibus")).toEqual([projects[1]]);
  });

  it("retorna todos os projetos para busca vazia", () => {
    expect(filterProjectsByName(projects, "  ")).toEqual(projects);
  });

  it("retorna lista vazia quando nenhum nome corresponde", () => {
    expect(filterProjectsByName(projects, "caminhões")).toEqual([]);
  });
});
