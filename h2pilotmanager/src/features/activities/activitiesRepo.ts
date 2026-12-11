import { supabase } from "../../lib/supabaseClient";
import type { Activity, ActivityInput } from "../../types/activity";

export async function createActivity(input: ActivityInput): Promise<Activity> {
  if (!input.project_id) throw new Error("O projeto é obrigatório");
  if (!input.name.trim()) throw new Error("O nome da atividade é obrigatório");
  const { data, error } = await supabase.from("activities").insert(input).select().single();
  if (error) throw error;
  return data as Activity;
}

export async function listActivitiesByProject(projectId: string, status?: Activity["status"]): Promise<Activity[]> {
  let query = supabase.from("activities").select("*").eq("project_id", projectId);
  if (status) query = query.eq("status", status);
  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Activity[];
}

export async function updateActivityStatus(id: string, status: Activity["status"]): Promise<Activity> {
  const { data, error } = await supabase.from("activities").update({ status }).eq("id", id).select().single();
  if (error) throw error;
  return data as Activity;
}

export async function updateActivity(id: string, input: Partial<ActivityInput>): Promise<Activity> {
  if (input.project_id !== undefined && !input.project_id) throw new Error("O projeto é obrigatório");
  if (input.name !== undefined && !input.name.trim()) throw new Error("O nome da atividade é obrigatório");
  const { data, error } = await supabase.from("activities").update(input).eq("id", id).select().single();
  if (error) throw error;
  return data as Activity;
}

export async function deleteActivity(id: string): Promise<void> {
  const { error } = await supabase.from("activities").delete().eq("id", id);
  if (error) throw error;
}
