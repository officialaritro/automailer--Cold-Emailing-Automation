import React, { useState, useEffect } from "react";
import { Mail, CheckCircle2, XCircle, Clock, Download, RefreshCw, BarChart3, TrendingUp } from "lucide-react";
import { Contact } from "../types/Contact";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { cn } from "../lib/utils";

interface DashboardProps {
  contacts: Contact[];
}

interface EmailStatus {
  contactId: number;
  status: "pending" | "sent" | "failed" | "opened";
  sentAt?: Date;
  error?: string;
}

const Dashboard: React.FC<DashboardProps> = ({ contacts }) => {
  const [statuses, setStatuses] = useState<EmailStatus[]>([]);
  const [currentlySending, setCurrentlySending] = useState<number | null>(null);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const initial: EmailStatus[] = contacts.map((c) => ({ contactId: c.id, status: "pending" }));
    setStatuses(initial);

    const send = async () => {
      for (let i = 0; i < contacts.length; i++) {
        const contact = contacts[i];
        setCurrentlySending(contact.id);
        await new Promise((r) => setTimeout(r, 2000));

        const success = Math.random() > 0.1;
        setStatuses((prev) =>
          prev.map((s) =>
            s.contactId === contact.id
              ? { ...s, status: success ? "sent" : "failed", sentAt: success ? new Date() : undefined, error: success ? undefined : "SMTP connection failed" }
              : s
          )
        );

        if (success && Math.random() > 0.7) {
          setTimeout(() => {
            setStatuses((prev) =>
              prev.map((s) => (s.contactId === contact.id ? { ...s, status: "opened" } : s))
            );
          }, Math.random() * 5000 + 2000);
        }
      }
      setCurrentlySending(null);
      setIsComplete(true);
    };
    send();
  }, [contacts]);

  const stats = {
    total: contacts.length,
    sent: statuses.filter((s) => s.status === "sent" || s.status === "opened").length,
    failed: statuses.filter((s) => s.status === "failed").length,
    opened: statuses.filter((s) => s.status === "opened").length,
    pending: statuses.filter((s) => s.status === "pending").length,
  };

  const exportResults = () => {
    const csv = [
      ["Name", "Company", "Email", "Status", "Sent At", "Error"],
      ...contacts.map((c) => {
        const s = statuses.find((x) => x.contactId === c.id);
        return [c.name, c.company, c.email, s?.status || "pending", s?.sentAt?.toLocaleString() || "", s?.error || ""];
      }),
    ].map((r) => r.join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "campaign-results.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const statusBadge = (status: EmailStatus["status"]) => {
    const map: Record<string, { variant: "default" | "success" | "destructive" | "warning"; label: string }> = {
      pending: { variant: "warning", label: "Pending" },
      sent: { variant: "success", label: "Sent" },
      failed: { variant: "destructive", label: "Failed" },
      opened: { variant: "success", label: "Opened" },
    };
    const b = map[status];
    return <Badge variant={b.variant}>{b.label}</Badge>;
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Campaign Dashboard</h2>
        <p className="mt-1 text-sm text-muted-foreground">Monitor your campaign progress and results.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
        {[
          { label: "Total", value: stats.total, icon: Mail, color: "text-foreground" },
          { label: "Sent", value: stats.sent, icon: CheckCircle2, color: "text-success" },
          { label: "Opened", value: stats.opened, icon: TrendingUp, color: "text-primary" },
          { label: "Failed", value: stats.failed, icon: XCircle, color: "text-destructive" },
          { label: "Pending", value: stats.pending, icon: Clock, color: "text-muted-foreground" },
        ].map((s) => (
          <div key={s.label} className="surface-raised p-4">
            <div className="flex items-center gap-2 mb-2">
              <s.icon className={cn("size-4", s.color)} />
              <span className="text-xs text-muted-foreground">{s.label}</span>
            </div>
            <p className={cn("text-2xl font-semibold tabular-nums", s.color)}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Progress */}
      <div className="surface-raised p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-foreground">Progress</h3>
          <div className="flex items-center gap-3">
            {!isComplete && (
              <span className="flex items-center gap-1.5 text-xs text-primary">
                <RefreshCw className="size-3 animate-spin" /> Sending...
              </span>
            )}
            <button onClick={exportResults} className="btn-ghost btn-sm">
              <Download className="size-3.5" /> Export
            </button>
          </div>
        </div>
        <Progress value={stats.sent + stats.failed} max={stats.total} />
        <p className="text-xs text-muted-foreground mt-2 tabular-nums">
          {stats.sent + stats.failed} of {stats.total} processed ({Math.round(((stats.sent + stats.failed) / stats.total) * 100)}%)
        </p>
      </div>

      {/* Results table */}
      <div className="surface-raised overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Contact</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Company</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Sent At</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {contacts.map((contact) => {
                const status = statuses.find((s) => s.contactId === contact.id);
                const isActive = currentlySending === contact.id;
                return (
                  <tr key={contact.id} className={cn("transition-colors", isActive && "bg-primary/5")}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {isActive ? <RefreshCw className="size-3.5 animate-spin text-primary" /> : <BarChart3 className="size-3.5 text-muted-foreground" />}
                        <div>
                          <p className="font-medium text-foreground">{contact.name}</p>
                          <p className="text-xs text-muted-foreground">{contact.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{contact.company}</td>
                    <td className="px-4 py-3">
                      {isActive ? <Badge variant="default">Sending...</Badge> : statusBadge(status?.status || "pending")}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell tabular-nums text-xs">
                      {status?.sentAt?.toLocaleString() || "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell text-xs">
                      {status?.error || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Completion */}
      {isComplete && (
        <div className="mt-6 surface-raised p-8 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-success/10">
            <CheckCircle2 className="size-6 text-success" />
          </div>
          <h3 className="text-xl font-semibold text-foreground">Campaign Complete</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Sent to {stats.sent} of {stats.total} contacts.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-4 max-w-md mx-auto">
            {[
              { label: "Success Rate", value: `${Math.round((stats.sent / stats.total) * 100)}%` },
              { label: "Open Rate", value: `${stats.sent > 0 ? Math.round((stats.opened / stats.sent) * 100) : 0}%` },
              { label: "Failed", value: `${stats.failed}` },
            ].map((m) => (
              <div key={m.label} className="surface p-3">
                <p className="text-xs text-muted-foreground">{m.label}</p>
                <p className="text-lg font-semibold text-foreground tabular-nums">{m.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
