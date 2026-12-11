import { supabase } from "../../lib/supabaseClient";
import type { Project, ProjectInput } from "../../types/project";

const TABLE = "projects";

export async function createProject(input: ProjectInput): Promise<Project> {
  if (!input.name.trim()) throw new Error("O nome do projeto é obrigatório");
  const { data, error } = await supabase.from(TABLE).insert(input).select().single();
  if (error) throw error;
  return data as Project;
}

export async function listProjects(): Promise<Project[]> {
  const { data, error } = await supabase.from(TABLE).select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Project[];
}

export async function getProjectById(id: string): Promise<Project | null> {
  const { data, error } = await supabase.from(TABLE).select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Project | null;
}

export async function updateProject(id: string, input: Partial<ProjectInput>): Promise<Project> {
  if (input.name !== undefined && !input.name.trim()) throw new Error("O nome do projeto é obrigatório");
  const { data, error } = await supabase.from(TABLE).update(input).eq("id", id).select().single();
  if (error) throw error;
  return data as Project;
}

export async function deleteProject(id: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq("id", id);
  if (error) throw error;
}
