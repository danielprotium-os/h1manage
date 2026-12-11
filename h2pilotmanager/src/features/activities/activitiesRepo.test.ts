import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Activity, ActivityInput } from "../../types/activity";

vi.mock("../../lib/supabaseClient", () => ({
  supabase: { from: vi.fn() },
}));

import { supabase } from "../../lib/supabaseClient";
import {
  createActivity,
  deleteActivity,
  listActivitiesByProject,
  updateActivity,
  updateActivityStatus,
} from "./activitiesRepo";

const activity: Activity = {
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

function createQuery(response: { data: unknown; error: Error | null }) {
  const query = {
    insert: vi.fn(() => query),
    select: vi.fn(() => query),
    single: vi.fn(async () => response),
    eq: vi.fn(() => query),
    order: vi.fn(() => query),
    update: vi.fn(() => query),
    delete: vi.fn(() => query),
    then: (resolve: (value: typeof response) => unknown, reject: (reason: unknown) => unknown) =>
      Promise.resolve(response).then(resolve, reject),
  };
  return query;
}

describe("activitiesRepo", () => {
  let query: ReturnType<typeof createQuery>;

  beforeEach(() => {
    vi.clearAllMocks();
    query = createQuery({ data: activity, error: null });
    vi.mocked(supabase.from).mockReturnValue(query as never);
  });

  it("cria atividade com os dados informados", async () => {
    const input: ActivityInput = {
      project_id: activity.project_id,
      name: activity.name,
      description: activity.description,
      responsible: activity.responsible,
      start_date: activity.start_date,
      due_date: activity.due_date,
      status: activity.status,
    };

    await expect(createActivity(input)).resolves.toEqual(activity);
    expect(supabase.from).toHaveBeenCalledWith("activities");
    expect(query.insert).toHaveBeenCalledWith(input);
    expect(query.select).toHaveBeenCalled();
    expect(query.single).toHaveBeenCalled();
  });

  it("valida projeto obrigatório antes de enviar ao banco", async () => {
    const input: ActivityInput = {
      project_id: "",
      name: activity.name,
      description: null,
      responsible: null,
      start_date: null,
      due_date: null,
      status: "não iniciada",
    };

    await expect(createActivity(input)).rejects.toThrow("O projeto é obrigatório");
    expect(supabase.from).not.toHaveBeenCalled();
  });

  it("lista atividades do projeto e aplica filtro de status", async () => {
    query = createQuery({ data: [activity], error: null });
    vi.mocked(supabase.from).mockReturnValue(query as never);

    await expect(listActivitiesByProject(activity.project_id, activity.status)).resolves.toEqual([activity]);
    expect(supabase.from).toHaveBeenCalledWith("activities");
    expect(query.select).toHaveBeenCalledWith("*");
    expect(query.eq).toHaveBeenNthCalledWith(1, "project_id", activity.project_id);
    expect(query.eq).toHaveBeenNthCalledWith(2, "status", activity.status);
    expect(query.order).toHaveBeenCalledWith("created_at", { ascending: false });
  });

  it("atualiza o status da atividade pelo id", async () => {
    const updatedActivity: Activity = { ...activity, status: "em andamento" };
    query = createQuery({ data: updatedActivity, error: null });
    vi.mocked(supabase.from).mockReturnValue(query as never);

    await expect(updateActivityStatus(activity.id, updatedActivity.status)).resolves.toEqual(updatedActivity);
    expect(query.update).toHaveBeenCalledWith({ status: updatedActivity.status });
    expect(query.eq).toHaveBeenCalledWith("id", activity.id);
    expect(query.select).toHaveBeenCalled();
    expect(query.single).toHaveBeenCalled();
  });

  it("atualiza os dados da atividade pelo id", async () => {
    const updatedActivity: Activity = { ...activity, name: "Estação instalada" };
    const changes: Partial<ActivityInput> = { name: updatedActivity.name };
    query = createQuery({ data: updatedActivity, error: null });
    vi.mocked(supabase.from).mockReturnValue(query as never);

    await expect(updateActivity(activity.id, changes)).resolves.toEqual(updatedActivity);
    expect(supabase.from).toHaveBeenCalledWith("activities");
    expect(query.update).toHaveBeenCalledWith(changes);
    expect(query.eq).toHaveBeenCalledWith("id", activity.id);
    expect(query.select).toHaveBeenCalled();
    expect(query.single).toHaveBeenCalled();
  });

  it("exclui atividade pelo id", async () => {
    query = createQuery({ data: null, error: null });
    vi.mocked(supabase.from).mockReturnValue(query as never);

    await expect(deleteActivity(activity.id)).resolves.toBeUndefined();
    expect(query.delete).toHaveBeenCalled();
    expect(query.eq).toHaveBeenCalledWith("id", activity.id);
  });
});
