import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, Mail, Search, ArrowRight, Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import Layout from "../components/layout/Layout";
import { Badge } from "../components/ui/badge";
import { campaigns } from "../services/api";
import type { Campaign } from "../services/api";

const STATUS_CONFIG: Record<string, { variant: "default" | "success" | "destructive" | "warning"; label: string; icon: React.ElementType }> = {
  DRAFT: { variant: "default", label: "Draft", icon: Clock },
  SENDING: { variant: "warning", label: "Sending", icon: Loader2 },
  PAUSED: { variant: "default", label: "Paused", icon: Clock },
  COMPLETED: { variant: "success", label: "Completed", icon: CheckCircle2 },
  FAILED: { variant: "destructive", label: "Failed", icon: XCircle },
};

const DashboardPage: React.FC = () => {
  const [campaignsList, setCampaignsList] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      const { campaigns: data } = await campaigns.list();
      setCampaignsList(data);
    } catch {
      // Silent fail for now
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = campaignsList.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Campaigns</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage and monitor your email campaigns.
          </p>
        </div>
        <Link to="/campaigns/new" className="btn-primary btn-md self-start">
          <Plus className="size-4" /> New Campaign
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-sm mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search campaigns..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input pl-9"
        />
      </div>

      {/* Campaigns */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="surface-raised p-12 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-xl bg-muted">
            <Mail className="size-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground">No campaigns yet</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first campaign to start sending emails.
          </p>
          <Link to="/campaigns/new" className="btn-primary btn-md mt-4 inline-flex">
            <Plus className="size-4" /> Create Campaign
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((campaign) => {
            const config = STATUS_CONFIG[campaign.status] || STATUS_CONFIG.DRAFT;
            const StatusIcon = config.icon;
            return (
              <Link
                key={campaign.id}
                to={`/campaigns/${campaign.id}`}
                className="surface-raised p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:border-primary/50 transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-medium text-foreground truncate">{campaign.name}</h3>
                    <Badge variant={config.variant}>
                      {config.icon === Loader2 ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : (
                        <StatusIcon className="size-3" />
                      )}
                      {config.label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{campaign.totalContacts} contacts</span>
                    {campaign.sentCount > 0 && <span>{campaign.sentCount} sent</span>}
                    {campaign.openedCount > 0 && <span>{campaign.openedCount} opened</span>}
                    <span>{new Date(campaign.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  {campaign.status === "DRAFT" && (
                    <span className="text-xs text-muted-foreground">Continue setup</span>
                  )}
                  <ArrowRight className="size-4 text-muted-foreground" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </Layout>
  );
};

export default DashboardPage;
