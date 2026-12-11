import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Activity } from "../../types/activity";

vi.mock("./activitiesRepo", () => ({
  deleteActivity: vi.fn(),
  listActivitiesByProject: vi.fn(),
  updateActivity: vi.fn(),
  updateActivityStatus: vi.fn(),
}));

import { deleteActivity, listActivitiesByProject, updateActivity, updateActivityStatus } from "./activitiesRepo";
import { ActivityList } from "./ActivityList";

const pendingActivity: Activity = {
  id: "activity-1",
  project_id: "project-1",
  name: "Preparar estação",
  description: null,
  responsible: null,
  start_date: null,
  due_date: null,
  status: "não iniciada",
  created_at: "2026-12-10T00:00:00.000Z",
};

const ongoingActivity: Activity = {
  ...pendingActivity,
  id: "activity-2",
  name: "Revisar instalação",
  status: "em andamento",
};

const detailedActivity: Activity = {
  ...pendingActivity,
  description: "Instalar e testar o equipamento",
  responsible: "Ana",
  start_date: "2026-12-01",
  due_date: "2026-12-20",
};

describe("ActivityList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listActivitiesByProject).mockResolvedValue([]);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("filtra atividades do projeto pelo status selecionado", async () => {
    vi.mocked(listActivitiesByProject)
      .mockResolvedValueOnce([pendingActivity, ongoingActivity])
      .mockResolvedValueOnce([ongoingActivity]);

    render(<ActivityList projectId="project-1" />);

    await waitFor(() => {
      expect(listActivitiesByProject).toHaveBeenCalledWith("project-1", undefined);
    });
    expect(await screen.findByText(pendingActivity.name)).toBeTruthy();
    expect(screen.getByText(ongoingActivity.name)).toBeTruthy();

    fireEvent.change(screen.getByRole("combobox", { name: "Filtrar atividades por status" }), {
      target: { value: "em andamento" },
    });

    await waitFor(() => {
      expect(listActivitiesByProject).toHaveBeenLastCalledWith("project-1", "em andamento");
      expect(screen.queryByText(pendingActivity.name)).toBeNull();
    });
    expect(screen.getByText(ongoingActivity.name)).toBeTruthy();
  });

  it("reflete na listagem o status atualizado de uma atividade", async () => {
    let storedActivities = [pendingActivity];
    vi.mocked(listActivitiesByProject).mockImplementation(async (projectId, status) =>
      storedActivities.filter(
        (activity) => activity.project_id === projectId && (!status || activity.status === status),
      ),
    );
    vi.mocked(updateActivityStatus).mockImplementation(async (activityId, status) => {
      const updatedActivity: Activity = { ...pendingActivity, id: activityId, status };
      storedActivities = storedActivities.map((activity) =>
        activity.id === activityId ? updatedActivity : activity,
      );
      return updatedActivity;
    });

    render(<ActivityList projectId="project-1" />);

    expect(await screen.findByText(pendingActivity.name)).toBeTruthy();
    fireEvent.change(screen.getByDisplayValue("não iniciada"), {
      target: { value: "em andamento" },
    });

    await waitFor(() => {
      expect(updateActivityStatus).toHaveBeenCalledWith(pendingActivity.id, "em andamento");
      expect(screen.getByDisplayValue("em andamento")).toBeTruthy();
    });
    expect(listActivitiesByProject).toHaveBeenCalledTimes(2);
  });

  it("mostra os detalhes da atividade e abre a edição", async () => {
    vi.mocked(listActivitiesByProject).mockResolvedValueOnce([detailedActivity]);

    render(<ActivityList projectId="project-1" />);

    expect(await screen.findByText(detailedActivity.description!)).toBeTruthy();
    expect(screen.getByText("Responsável: Ana")).toBeTruthy();
    expect(screen.getByText("Início: 2026-12-01")).toBeTruthy();
    expect(screen.getByText("Prazo: 2026-12-20")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Editar Preparar estação" }));

    expect(screen.getByRole("button", { name: "Salvar alterações" })).toBeTruthy();
    expect(screen.getByDisplayValue(detailedActivity.description!)).toBeTruthy();
  });

  it("mostra estado vazio quando o projeto não possui atividades", async () => {
    render(<ActivityList projectId="project-1" />);

    expect(await screen.findByText("Nenhuma atividade encontrada.")).toBeTruthy();
  });

  it("exibe erros ao carregar atividades", async () => {
    vi.mocked(listActivitiesByProject).mockRejectedValueOnce(new Error("Falha ao carregar atividades"));

    render(<ActivityList projectId="project-1" />);

    expect(await screen.findByText("Falha ao carregar atividades")).toBeTruthy();
  });

  it("exibe erros ao atualizar o status de uma atividade", async () => {
    vi.mocked(listActivitiesByProject).mockResolvedValueOnce([pendingActivity]);
    vi.mocked(updateActivityStatus).mockRejectedValueOnce(new Error("Falha ao atualizar atividade"));

    render(<ActivityList projectId="project-1" />);

    fireEvent.change(await screen.findByDisplayValue("não iniciada"), {
      target: { value: "em andamento" },
    });

    expect(await screen.findByText("Falha ao atualizar atividade")).toBeTruthy();
  });

  it("exibe erros ao excluir uma atividade", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(listActivitiesByProject).mockResolvedValueOnce([pendingActivity]);
    vi.mocked(deleteActivity).mockRejectedValueOnce(new Error("Falha ao excluir atividade"));

    render(<ActivityList projectId="project-1" />);
    fireEvent.click(await screen.findByRole("button", { name: "Excluir Preparar estação" }));

    expect(await screen.findByText("Falha ao excluir atividade")).toBeTruthy();
  });
});
