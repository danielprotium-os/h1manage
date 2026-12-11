export type Activity = {
  id: string;
  project_id: string;
  name: string;
  description: string | null;
  responsible: string | null;
  start_date: string | null;
  due_date: string | null;
  status: "não iniciada" | "em andamento" | "aguardando terceiros" | "concluída" | "cancelada";
  created_at: string;
};

export type ActivityInput = Omit<Activity, "id" | "created_at">;
