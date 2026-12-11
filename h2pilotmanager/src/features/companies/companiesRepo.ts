import { supabase } from "../../lib/supabaseClient";
import type { Company, CompanyInput } from "../../types/company";

export async function createCompany(input: CompanyInput): Promise<Company> {
  if (!input.name.trim()) throw new Error("O nome da empresa é obrigatório");
  const { data, error } = await supabase.from("companies").insert(input).select().single();
  if (error) throw error;
  return data as Company;
}

export async function listCompanies(): Promise<Company[]> {
  const { data, error } = await supabase.from("companies").select("*").order("name");
  if (error) throw error;
  return (data ?? []) as Company[];
}

export async function getCompanyById(id: string): Promise<Company | null> {
  const { data, error } = await supabase.from("companies").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as Company | null;
}

export async function updateCompany(id: string, input: Partial<CompanyInput>): Promise<Company> {
  if (input.name !== undefined && !input.name.trim()) throw new Error("O nome da empresa é obrigatório");
  const { data, error } = await supabase.from("companies").update(input).eq("id", id).select().single();
  if (error) throw error;
  return data as Company;
}

export async function deleteCompany(id: string): Promise<void> {
  const { error } = await supabase.from("companies").delete().eq("id", id);
  if (error) throw error;
}
