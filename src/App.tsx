import { useMemo, useState } from 'react';
import LeadFormModal from './components/LeadFormModal';
import LeadList from './components/LeadList';
import StatCard from './components/StatCard';
import { createLead, isOverdue, loadLeads, saveLeads } from './lib/leads';
import {
  LEAD_STATUSES,
  type Lead,
  type LeadInput,
  type StatusFilter,
} from './types/lead';

type ModalState = { kind: 'add' } | { kind: 'edit'; lead: Lead } | null;

export default function App() {
  const [leads, setLeads] = useState<Lead[]>(loadLeads);
  const [modal, setModal] = useState<ModalState>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const stats = useMemo(
    () => ({
      total: leads.length,
      newCount: leads.filter((l) => l.status === 'New').length,
      overdueCount: leads.filter((l) => isOverdue(l)).length,
      wonCount: leads.filter((l) => l.status === 'Won').length,
    }),
    [leads],
  );

  // Statistics above always use ALL leads; only the list below is filtered.
  const filteredLeads = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return leads.filter(
      (lead) =>
        (statusFilter === 'All' || lead.status === statusFilter) &&
        lead.name.toLowerCase().includes(query),
    );
  }, [leads, searchQuery, statusFilter]);

  const hasActiveFilters = searchQuery.trim() !== '' || statusFilter !== 'All';

  function clearFilters() {
    setSearchQuery('');
    setStatusFilter('All');
  }

  /** Single place where state + LocalStorage stay in sync. */
  function updateLeads(next: Lead[]) {
    setLeads(next);
    saveLeads(next);
  }

  function handleAdd(input: LeadInput) {
    updateLeads([createLead(input), ...leads]);
    setModal(null);
  }

  function handleEdit(input: LeadInput) {
    if (modal?.kind !== 'edit') return;
    const updated: Lead = {
      ...modal.lead,
      ...input,
      updatedAt: new Date().toISOString(),
    };
    updateLeads(leads.map((l) => (l.id === updated.id ? updated : l)));
    setModal(null);
  }

  function handleDelete() {
    if (!deleteTarget) return;
    updateLeads(leads.filter((l) => l.id !== deleteTarget.id));
    setDeleteTarget(null);
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <h1 className="text-lg font-semibold tracking-tight">Mini Lead Follow-Up Tracker</h1>
            <p className="text-sm text-slate-500">Keep track of leads and follow-ups</p>
          </div>
          <button
            type="button"
            onClick={() => setModal({ kind: 'add' })}
            className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium whitespace-nowrap text-white hover:bg-indigo-700"
          >
            + Add Lead
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl min-w-0 space-y-4 px-4 py-6 sm:space-y-6 sm:px-6">
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Lead summary">
          <StatCard label="Total Leads" value={stats.total} hint="All leads you are tracking" />
          <StatCard label="New" value={stats.newCount} hint="Not contacted yet" />
          <StatCard label="Overdue Follow-Ups" value={stats.overdueCount} hint="Past due and still open" tone="danger" />
          <StatCard label="Won" value={stats.wonCount} hint="Successfully converted" />
        </section>

        <section
          aria-label="Search and filter"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name…"
              aria-label="Search leads by name"
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:flex-1"
            />
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
              {(['All', ...LEAD_STATUSES] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={statusFilter === status}
                  onClick={() => setStatusFilter(status)}
                  className={
                    statusFilter === status
                      ? 'rounded-full bg-indigo-600 px-3 py-2 text-sm font-medium text-white'
                      : 'rounded-full border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50'
                  }
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
            <p aria-live="polite">
              Showing {filteredLeads.length} of {leads.length} lead
              {leads.length === 1 ? '' : 's'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-medium text-indigo-600 hover:text-indigo-800"
              >
                Clear filters
              </button>
            )}
          </div>
        </section>

        {leads.length === 0 ? (
          <section
            aria-label="Leads"
            className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm"
          >
            <h2 className="text-base font-semibold text-slate-800">No leads yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Click “Add Lead” to create your first lead. It will be saved in your
              browser and shown here.
            </p>
          </section>
        ) : filteredLeads.length === 0 ? (
          <section
            aria-label="Leads"
            className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm"
          >
            <h2 className="text-base font-semibold text-slate-800">No leads match your filters</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {searchQuery.trim() !== '' ? (
                <>
                  No lead named “{searchQuery.trim()}”
                  {statusFilter !== 'All' && (
                    <>
                      {' '}with status <strong>{statusFilter}</strong>
                    </>
                  )}
                  .
                </>
              ) : (
                <>
                  No leads with status <strong>{statusFilter}</strong>.
                </>
              )}{' '}
              Try a different search or clear the filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Clear filters
            </button>
          </section>
        ) : (
          <LeadList
            leads={filteredLeads}
            onEdit={(lead) => setModal({ kind: 'edit', lead })}
            onDelete={setDeleteTarget}
          />
        )}
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-8 text-xs text-slate-400 sm:px-6">
        TrueValue Developer Intern Test · Mini Lead Follow-Up Tracker
      </footer>

      {modal && (
        <LeadFormModal
          key={modal.kind === 'edit' ? modal.lead.id : 'new'}
          lead={modal.kind === 'edit' ? modal.lead : undefined}
          onClose={() => setModal(null)}
          onSubmit={modal.kind === 'edit' ? handleEdit : handleAdd}
        />
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-10 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4"
          role="presentation"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm delete"
            className="my-auto max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold">Delete lead?</h2>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This
              cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
