import { supabase } from "../../lib/supabaseClient";
import type { Company } from "../../types/company";

export async function linkCompanyToProject(projectId: string, companyId: string): Promise<void> {
  const { error } = await supabase
    .from("project_companies")
    .upsert({ project_id: projectId, company_id: companyId }, { onConflict: "project_id,company_id" });
  if (error) throw error;
}

export async function unlinkCompanyFromProject(projectId: string, companyId: string): Promise<void> {
  const { error } = await supabase
    .from("project_companies")
    .delete()
    .eq("project_id", projectId)
    .eq("company_id", companyId);
  if (error) throw error;
}

export async function listCompaniesForProject(projectId: string): Promise<Company[]> {
  const { data, error } = await supabase
    .from("project_companies")
    .select("company:companies(*)")
    .eq("project_id", projectId);
  if (error) throw error;
  const rows = (data ?? []) as Array<{ company: Company | Company[] }>;
  return rows
    .map((row) => Array.isArray(row.company) ? row.company[0] : row.company)
    .filter((company): company is Company => Boolean(company));
}
