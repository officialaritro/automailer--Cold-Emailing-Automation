import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Mail, CheckCircle2, XCircle, TrendingUp, Loader2, RefreshCw } from "lucide-react";
import Layout from "../components/layout/Layout";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { campaigns, contacts as contactsApi } from "../services/api";
import type { CampaignDetail, Contact as ApiContact } from "../services/api";
import { cn } from "../lib/utils";

const STATUS_CONFIG: Record<string, { variant: "default" | "success" | "destructive" | "warning"; label: string }> = {
  PENDING: { variant: "warning", label: "Pending" },
  SENT: { variant: "success", label: "Sent" },
  OPENED: { variant: "success", label: "Opened" },
  FAILED: { variant: "destructive", label: "Failed" },
  BOUNCED: { variant: "destructive", label: "Bounced" },
};

const CampaignDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [campaign, setCampaign] = useState<CampaignDetail | null>(null);
  const [contacts, setContacts] = useState<ApiContact[]>([]);
  const [stats, setStats] = useState<null | { total: number; pending: number; sent: number; opened: number; bounced: number; failed: number; successRate: number; openRate: number }>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    loadData(id);
    const interval = setInterval(() => loadData(id!), 5000);
    return () => clearInterval(interval);
  }, [id]);

  const loadData = async (campaignId: string) => {
    try {
      const [{ campaign: c }, { contacts: ct }, s] = await Promise.all([
        campaigns.get(campaignId),
        contactsApi.list(campaignId, { limit: 100 }),
        campaigns.stats(campaignId),
      ]);
      setCampaign(c);
      setContacts(ct);
      setStats(s.stats);
    } catch {
      // Silent
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (!campaign) return null;

  const statusColors: Record<string, string> = {
    DRAFT: "text-muted-foreground",
    SENDING: "text-warning",
    PAUSED: "text-muted-foreground",
    COMPLETED: "text-success",
    FAILED: "text-destructive",
  };

  return (
    <Layout>
      <div className="flex items-center gap-4 mb-6">
        <Link to="/" className="btn-ghost btn-sm">
          <ArrowLeft className="size-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{campaign.name}</h1>
          <p className={cn("text-sm font-medium capitalize", statusColors[campaign.status])}>
            {campaign.status.toLowerCase()}
          </p>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total", value: stats.total, icon: Mail, color: "text-foreground" },
            { label: "Sent", value: stats.sent, icon: CheckCircle2, color: "text-success" },
            { label: "Opened", value: stats.opened, icon: TrendingUp, color: "text-primary" },
            { label: "Failed", value: stats.failed, icon: XCircle, color: "text-destructive" },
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
      )}

      {/* Progress */}
      {stats && (
        <div className="surface-raised p-5 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-foreground">Progress</h3>
            {campaign.status === "SENDING" && (
              <span className="flex items-center gap-1.5 text-xs text-warning">
                <RefreshCw className="size-3 animate-spin" /> Sending...
              </span>
            )}
          </div>
          <Progress value={stats.sent + stats.failed} max={stats.total} />
          <p className="text-xs text-muted-foreground mt-2 tabular-nums">
            {stats.sent + stats.failed} of {stats.total} processed ({stats.total > 0 ? Math.round(((stats.sent + stats.failed) / stats.total) * 100) : 0}%)
          </p>
          {stats.sent > 0 && (
            <p className="text-xs text-muted-foreground mt-1">
              Open rate: {stats.openRate}% · Success rate: {stats.successRate}%
            </p>
          )}
        </div>
      )}

      {/* Contacts */}
      <div className="surface-raised overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Contact</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Company</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Sent At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {contacts.map((contact) => {
                const config = STATUS_CONFIG[contact.status] || STATUS_CONFIG.PENDING;
                return (
                  <tr key={contact.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{contact.name}</p>
                      <p className="text-xs text-muted-foreground">{contact.email}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{contact.company}</td>
                    <td className="px-4 py-3">
                      <Badge variant={config.variant}>{config.label}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell text-xs tabular-nums">
                      {contact.sentAt ? new Date(contact.sentAt).toLocaleString() : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

export default CampaignDetailPage;
