export type Project = {
  id: string;
  name: string;
  description: string | null;
  mobility_type: string | null;
  location: string | null;
  start_date: string | null;
  expected_end_date: string | null;
  status: "ativo" | "concluído";
  created_at: string;
};

export type ProjectInput = Omit<Project, "id" | "created_at">;
