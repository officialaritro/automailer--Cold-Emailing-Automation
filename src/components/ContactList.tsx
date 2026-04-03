import React, { useState, useMemo, useCallback } from "react";
import { Search, ChevronLeft, ChevronRight, Building, Mail, CheckCircle2, AlertCircle, Eye } from "lucide-react";
import { Contact } from "../types/Contact";
import { cn } from "../lib/utils";

interface ContactListProps {
  contacts: Contact[];
  onNext: () => void;
  onPreview: (contact: Contact) => void;
  onSelectionChange?: (selected: Contact[]) => void;
}

const ContactList: React.FC<ContactListProps> = ({ contacts, onNext, onPreview, onSelectionChange }) => {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set(contacts.map((c) => c.id)));
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(50);

  const filtered = useMemo(() => {
    if (!search) return contacts;
    const q = search.toLowerCase();
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [contacts, search]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const start = (page - 1) * perPage;
  const pageContacts = filtered.slice(start, start + perPage);

  const validContacts = useMemo(() => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return contacts.filter((c) => c.name && c.email && c.title && c.company && re.test(c.email));
  }, [contacts]);

  const invalidContacts = useMemo(() => contacts.length - validContacts.length, [contacts, validContacts]);

  const toggleContact = useCallback((id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    setSelected((prev) => (prev.size === contacts.length ? new Set() : new Set(contacts.map((c) => c.id))));
  }, [contacts]);

  React.useEffect(() => {
    if (onSelectionChange) {
      onSelectionChange(contacts.filter((c) => selected.has(c.id)));
    }
  }, [selected, contacts, onSelectionChange]);

  React.useEffect(() => {
    setPage(1);
  }, [search, perPage]);

  const emailValid = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Review Contacts</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Verify the extracted contacts and select who should receive your campaign.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Total", value: contacts.length, color: "text-foreground" },
          { label: "Valid", value: validContacts.length, color: "text-success" },
          { label: "Invalid", value: invalidContacts, color: "text-destructive" },
          { label: "Selected", value: selected.size, color: "text-primary" },
        ].map((stat) => (
          <div key={stat.label} className="surface-raised p-4">
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className={cn("text-2xl font-semibold mt-1 tabular-nums", stat.color)}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, company, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9"
          />
        </div>
        <div className="flex items-center gap-2">
          <select
            value={perPage}
            onChange={(e) => setPerPage(Number(e.target.value))}
            className="input w-auto text-sm"
          >
            {[25, 50, 100, 200].map((n) => (
              <option key={n} value={n}>{n} per page</option>
            ))}
          </select>
          <button onClick={toggleAll} className="btn-secondary btn-sm">
            {selected.size === contacts.length ? "Deselect All" : "Select All"}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="surface-raised overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="w-10 px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selected.size === contacts.length && contacts.length > 0}
                    onChange={toggleAll}
                    className="size-4 rounded border-border text-primary focus:ring-primary"
                  />
                </th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Contact</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Company</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Title</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                <th className="w-16 px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pageContacts.map((contact) => {
                const isValid = emailValid(contact.email) && contact.name && contact.title && contact.company;
                const isSelected = selected.has(contact.id);
                return (
                  <tr
                    key={contact.id}
                    className={cn(
                      "transition-colors hover:bg-accent/50",
                      !isValid && "bg-destructive/5"
                    )}
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleContact(contact.id)}
                        disabled={!isValid}
                        className="size-4 rounded border-border text-primary focus:ring-primary disabled:opacity-40"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-foreground">{contact.name}</p>
                        <p className="text-xs text-muted-foreground">{contact.email}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Building className="size-3.5" />
                        {contact.company}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{contact.title}</td>
                    <td className="px-4 py-3">
                      {isValid ? (
                        <span className="badge badge-success"><CheckCircle2 className="size-3" /> Valid</span>
                      ) : (
                        <span className="badge badge-destructive"><AlertCircle className="size-3" /> Invalid</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => onPreview(contact)}
                        className="btn-ghost btn-sm"
                        title="Preview email"
                      >
                        <Eye className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Showing {start + 1}–{Math.min(start + perPage, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-ghost btn-sm disabled:opacity-30"
              >
                <ChevronLeft className="size-4" />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 5) pageNum = i + 1;
                else if (page <= 3) pageNum = i + 1;
                else if (page >= totalPages - 2) pageNum = totalPages - 4 + i;
                else pageNum = page - 2 + i;

                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={cn(
                      "btn-sm min-w-8 px-2",
                      page === pageNum ? "btn-primary" : "btn-ghost"
                    )}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-ghost btn-sm disabled:opacity-30"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Continue */}
      <div className="mt-6 flex justify-end">
        <button
          onClick={onNext}
          disabled={selected.size === 0}
          className={cn(
            "btn-lg",
            selected.size > 0 ? "btn-primary" : "btn-secondary opacity-50 cursor-not-allowed"
          )}
        >
          Continue with {selected.size} contact{selected.size !== 1 ? "s" : ""}
        </button>
      </div>
    </div>
  );
};

export default ContactList;
