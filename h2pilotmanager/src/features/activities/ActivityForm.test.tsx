import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Activity, ActivityInput } from "../../types/activity";

vi.mock("./activitiesRepo", () => ({
  createActivity: vi.fn(),
  updateActivity: vi.fn(),
}));

import { createActivity, updateActivity } from "./activitiesRepo";
import { ActivityForm } from "./ActivityForm";

const savedActivity: Activity = {
  id: "activity-1",
  project_id: "project-1",
  name: "Instalar estação",
  description: null,
  responsible: null,
  start_date: null,
  due_date: null,
  status: "não iniciada",
  created_at: "2026-12-10T00:00:00.000Z",
};

describe("ActivityForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(createActivity).mockResolvedValue(savedActivity);
    vi.mocked(updateActivity).mockResolvedValue(savedActivity);
  });

  it("cria atividade vinculada ao projeto e notifica ao salvar", async () => {
    const onSaved = vi.fn();
    const input: ActivityInput = {
      project_id: "project-1",
      name: "Instalar estação",
      description: null,
      responsible: null,
      start_date: null,
      due_date: null,
      status: "não iniciada",
    };

    render(<ActivityForm projectId={input.project_id} onSaved={onSaved} />);
    fireEvent.change(screen.getByLabelText(/Nome/), { target: { value: input.name } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar atividade" }));

    await waitFor(() => {
      expect(createActivity).toHaveBeenCalledWith(input);
      expect(onSaved).toHaveBeenCalledWith(savedActivity);
    });
  });

  it("permite escolher o status inicial da atividade", async () => {
    const onSaved = vi.fn();

    render(<ActivityForm projectId="project-1" onSaved={onSaved} />);
    fireEvent.change(screen.getByLabelText("Nome *"), { target: { value: "Instalar estação" } });
    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "em andamento" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar atividade" }));

    await waitFor(() => {
      expect(createActivity).toHaveBeenCalledWith({
        project_id: "project-1",
        name: "Instalar estação",
        description: null,
        responsible: null,
        start_date: null,
        due_date: null,
        status: "em andamento",
      });
    });
  });

  it("preenche e salva todos os dados de uma atividade existente", async () => {
    const existingActivity: Activity = {
      ...savedActivity,
      name: "Preparar estação",
      description: "Instalar e testar o equipamento",
      responsible: "Ana",
      start_date: "2026-12-01",
      due_date: "2026-12-20",
      status: "em andamento",
    };
    const updatedActivity = { ...existingActivity, name: "Preparar estação piloto" };
    vi.mocked(updateActivity).mockResolvedValue(updatedActivity);
    const onSaved = vi.fn();

    render(
      <ActivityForm projectId="project-1" activity={existingActivity} onSaved={onSaved} />,
    );
    expect(screen.getByDisplayValue(existingActivity.description!)).toBeTruthy();
    expect(screen.getByDisplayValue(existingActivity.responsible!)).toBeTruthy();
    expect(screen.getByDisplayValue(existingActivity.start_date!)).toBeTruthy();
    expect(screen.getByDisplayValue(existingActivity.due_date!)).toBeTruthy();
    expect(screen.getByDisplayValue(existingActivity.status)).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Nome *"), { target: { value: updatedActivity.name } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => {
      expect(updateActivity).toHaveBeenCalledWith(existingActivity.id, {
        project_id: existingActivity.project_id,
        name: updatedActivity.name,
        description: existingActivity.description,
        responsible: existingActivity.responsible,
        start_date: existingActivity.start_date,
        due_date: existingActivity.due_date,
        status: existingActivity.status,
      });
      expect(onSaved).toHaveBeenCalledWith(updatedActivity);
    });
    expect(createActivity).not.toHaveBeenCalled();
  });

  it("exibe erros do repositório sem notificar sucesso", async () => {
    vi.mocked(createActivity).mockRejectedValueOnce(new Error("Falha ao criar atividade"));
    const onSaved = vi.fn();

    render(<ActivityForm projectId="project-1" onSaved={onSaved} />);
    fireEvent.change(screen.getByLabelText(/Nome/), { target: { value: "Instalar estação" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar atividade" }));

    expect(await screen.findByText("Falha ao criar atividade")).toBeTruthy();
    expect(onSaved).not.toHaveBeenCalled();
  });
});
