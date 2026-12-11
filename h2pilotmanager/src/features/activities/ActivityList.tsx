import { useEffect, useState } from "react";
import type { Activity } from "../../types/activity";
import { ACTIVITY_STATUSES } from "../../types/enums";
import { deleteActivity, listActivitiesByProject, updateActivityStatus } from "./activitiesRepo";
import { ActivityForm } from "./ActivityForm";

type Props = { projectId: string; refreshKey?: number };

export function ActivityList({ projectId, refreshKey = 0 }: Props) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [status, setStatus] = useState<Activity["status"] | "">("");
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [error, setError] = useState("");

  async function load() {
    try { setActivities(await listActivitiesByProject(projectId, status || undefined)); setError(""); }
    catch (err) { setError(err instanceof Error ? err.message : "Não foi possível carregar atividades"); }
  }

  useEffect(() => { void load(); }, [projectId, status, refreshKey]);

  async function changeStatus(activity: Activity, newStatus: Activity["status"]) {
    setError("");
    try {
      await updateActivityStatus(activity.id, newStatus);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível atualizar a atividade");
    }
  }

  async function remove(activity: Activity) {
    if (!window.confirm(`Excluir a atividade "${activity.name}"?`)) return;
    setError("");
    try {
      await deleteActivity(activity.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível excluir a atividade");
    }
  }

  return (
    <section className="grid gap-3">
      <select aria-label="Filtrar atividades por status" className="w-fit rounded border p-2" value={status}
        onChange={(event) => setStatus(event.target.value as Activity["status"] | "")}>
        <option value="">Todos os status</option>
        {ACTIVITY_STATUSES.map((value) => <option key={value}>{value}</option>)}
      </select>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {editingActivity && (
        <ActivityForm
          key={editingActivity.id}
          projectId={projectId}
          activity={editingActivity}
          onSaved={() => { setEditingActivity(null); void load(); }}
          onCancel={() => setEditingActivity(null)}
        />
      )}
      {activities.length === 0 ? <p>Nenhuma atividade encontrada.</p> : (
        <div className="grid gap-2">{activities.map((activity) => (
          <article key={activity.id} className="grid gap-3 rounded border p-3 md:grid-cols-[1fr_auto] md:items-center">
            <div className="grid gap-1">
              <strong>{activity.name}</strong>
              {activity.description && <p className="whitespace-pre-wrap break-words text-sm">{activity.description}</p>}
              <div className="flex flex-wrap gap-x-4 text-sm text-gray-600">
                {activity.responsible && <span>Responsável: {activity.responsible}</span>}
                {activity.start_date && <span>Início: {activity.start_date}</span>}
                {activity.due_date && <span>Prazo: {activity.due_date}</span>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select aria-label={`Status de ${activity.name}`} className="rounded border p-2" value={activity.status}
                onChange={(event) => void changeStatus(activity, event.target.value as Activity["status"])}>
                {ACTIVITY_STATUSES.map((value) => <option key={value}>{value}</option>)}
              </select>
              <button className="text-blue-600" aria-label={`Editar ${activity.name}`}
                onClick={() => setEditingActivity(activity)}>Editar</button>
              <button className="text-red-600" aria-label={`Excluir ${activity.name}`}
                onClick={() => void remove(activity)}>Excluir</button>
            </div>
          </article>
        ))}</div>
      )}
    </section>
  );
}
