import { isOverdue } from '../lib/leads';
import type { Lead, LeadStatus } from '../types/lead';

const STATUS_STYLES: Record<LeadStatus, string> = {
  New: 'bg-blue-50 text-blue-700 ring-blue-200',
  Contacted: 'bg-amber-50 text-amber-700 ring-amber-200',
  Won: 'bg-green-50 text-green-700 ring-green-200',
  Lost: 'bg-slate-100 text-slate-600 ring-slate-200',
};

interface LeadListProps {
  leads: Lead[];
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}

function StatusBadge({ lead }: { lead: Lead }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${STATUS_STYLES[lead.status]}`}
    >
      {lead.status}
    </span>
  );
}

function ActionButtons({
  lead,
  onEdit,
  onDelete,
}: {
  lead: Lead;
  onEdit: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={() => onEdit(lead)}
        className="flex-1 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:flex-none md:flex-1 lg:flex-none"
      >
        Edit
      </button>
      <button
        type="button"
        onClick={() => onDelete(lead)}
        className="flex-1 rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 sm:flex-none md:flex-1 lg:flex-none"
      >
        Delete
      </button>
    </>
  );
}

export default function LeadList({ leads, onEdit, onDelete }: LeadListProps) {
  return (
    <section aria-label="Leads" className="min-w-0">
      {/* Mobile / small screens: stacked cards, no horizontal scrolling. */}
      <div className="space-y-3 md:hidden">
        {leads.map((lead) => {
          const overdue = isOverdue(lead);
          return (
            <article
              key={lead.id}
              className={`min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${
                overdue ? 'border-red-200 bg-red-50' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 font-medium break-words text-slate-900">
                  {lead.name}
                </h3>
                <StatusBadge lead={lead} />
              </div>
              <dl className="mt-3 space-y-1 text-sm text-slate-600">
                {lead.email && (
                  <div className="min-w-0 break-all">
                    <dt className="inline text-slate-400">Email: </dt>
                    <dd className="inline">{lead.email}</dd>
                  </div>
                )}
                {lead.phone && (
                  <div className="min-w-0 break-all">
                    <dt className="inline text-slate-400">Phone: </dt>
                    <dd className="inline">{lead.phone}</dd>
                  </div>
                )}
                <div>
                  <dt className="inline text-slate-400">Follow-up: </dt>
                  <dd className="inline">
                    {lead.followUpDate ?? '—'}
                    {overdue && (
                      <span className="ml-2 font-medium text-red-600">Overdue</span>
                    )}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 flex gap-2">
                <ActionButtons lead={lead} onEdit={onEdit} onDelete={onDelete} />
              </div>
            </article>
          );
        })}
      </div>

      {/* Tablet and desktop: table. */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-0 text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Follow-up</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => {
                const overdue = isOverdue(lead);
                return (
                  <tr
                    key={lead.id}
                    className={`border-b border-slate-100 last:border-0 ${
                      overdue ? 'bg-red-50' : ''
                    }`}
                  >
                    <td className="max-w-44 px-4 py-3 font-medium break-words text-slate-900">
                      {lead.name}
                    </td>
                    <td className="max-w-48 px-4 py-3 break-all text-slate-600">
                      {lead.email || lead.phone}
                      {lead.email && lead.phone && (
                        <span className="block text-xs text-slate-400">{lead.phone}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge lead={lead} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                      {lead.followUpDate ?? '—'}
                      {overdue && (
                        <span className="ml-2 font-medium text-red-600">Overdue</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <ActionButtons lead={lead} onEdit={onEdit} onDelete={onDelete} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
