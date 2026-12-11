import { useState } from "react";
import type { Project } from "./types/project";
import { ProjectList } from "./features/projects/ProjectList";
import { ProjectForm } from "./features/projects/ProjectForm";
import { ProjectDetail } from "./features/projects/ProjectDetail";
import { CompanyList } from "./features/companies/CompanyList";

type View = "projects" | "companies";

export default function App() {
  const [view, setView] = useState<View>("projects");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [creatingProject, setCreatingProject] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main className="mx-auto min-h-screen max-w-5xl p-4">
      <nav className="mb-6 flex gap-2 border-b pb-3">
        <button className={view === "projects" ? "font-bold text-blue-700" : ""} onClick={() => { setView("projects"); setSelectedProject(null); }}>
          Projetos
        </button>
        <button className={view === "companies" ? "font-bold text-blue-700" : ""} onClick={() => { setView("companies"); setSelectedProject(null); }}>
          Empresas
        </button>
      </nav>
      {view === "companies" ? <CompanyList /> : selectedProject ? (
        <ProjectDetail project={selectedProject} onUpdated={(project) => setSelectedProject(project)} onBack={() => setSelectedProject(null)} />
      ) : creatingProject ? (
        <ProjectForm onSaved={(project) => { setCreatingProject(false); setSelectedProject(project); setRefreshKey((value) => value + 1); }} onCancel={() => setCreatingProject(false)} />
      ) : (
        <ProjectList refreshKey={refreshKey} onCreate={() => setCreatingProject(true)} onOpen={(project) => setSelectedProject(project)} />
      )}
    </main>
  );
}
