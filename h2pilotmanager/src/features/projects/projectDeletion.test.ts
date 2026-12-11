import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../lib/supabaseClient", () => ({
  supabase: { from: vi.fn() },
}));

import { supabase } from "../../lib/supabaseClient";
import { deleteProject } from "./projectsRepo";
import projectCompaniesMigration from "../../supabase/migrations/20261209123800_create_project_companies.sql?raw";
import activitiesMigration from "../../supabase/migrations/20261209124000_create_activities.sql?raw";
import companiesMigration from "../../supabase/migrations/20261209123600_create_companies.sql?raw";

describe("project deletion", () => {
  const eq = vi.fn();
  const remove = vi.fn(() => ({ eq }));

  beforeEach(() => {
    vi.clearAllMocks();
    eq.mockResolvedValue({ error: null });
    vi.mocked(supabase.from).mockReturnValue({ delete: remove } as never);
  });

  it("deletes the requested project row", async () => {
    await expect(deleteProject("project-1")).resolves.toBeUndefined();

    expect(supabase.from).toHaveBeenCalledWith("projects");
    expect(remove).toHaveBeenCalled();
    expect(eq).toHaveBeenCalledWith("id", "project-1");
  });

  it("defines cascading project foreign keys for activities and company links", () => {
    expect(activitiesMigration).toMatch(
      /foreign key \(project_id\)\s+references public\.projects \(id\)\s+on delete cascade/i,
    );
    expect(projectCompaniesMigration).toMatch(
      /foreign key \(project_id\)\s+references public\.projects \(id\)\s+on delete cascade/i,
    );
    expect(projectCompaniesMigration).toMatch(
      /foreign key \(company_id\)\s+references public\.companies \(id\)\s+on delete cascade/i,
    );
    expect(companiesMigration).not.toMatch(/references\s+public\.projects/i);
  });
});
