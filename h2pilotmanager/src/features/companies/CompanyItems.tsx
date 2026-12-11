import type { ReactNode } from "react";
import type { Company } from "../../types/company";

type Props = {
  companies: Company[];
  emptyMessage: string;
  renderAction?: (company: Company) => ReactNode;
};

export function CompanyItems({ companies, emptyMessage, renderAction }: Props) {
  if (companies.length === 0) return <p>{emptyMessage}</p>;

  return (
    <div className="grid gap-2">
      {companies.map((company) => (
        <article key={company.id} className="flex items-center justify-between rounded border p-3">
          <span>
            <strong>{company.name}</strong>
            {company.category && <span className="ml-2 text-sm text-gray-500">{company.category}</span>}
          </span>
          {renderAction?.(company)}
        </article>
      ))}
    </div>
  );
}
