import React, { useState, useEffect, useCallback } from "react";
import { Shield, Clock, Mail, AlertTriangle, Send, Rocket } from "lucide-react";
import { Contact } from "../types/Contact";
import { EmailSettings } from "../types/emailSettings";
import { EmailService } from "../services/emailService";
import EmailAuthentication from "./EmailAuthentication";
import { cn } from "../lib/utils";

interface CampaignSettingsProps {
  settings: EmailSettings;
  onChange: (settings: Partial<EmailSettings>) => void;
  onLaunch: () => void;
  contactCount: number;
  isSending: boolean;
  emailService: EmailService;
  selectedContacts: Contact[];
}

const CampaignSettings: React.FC<CampaignSettingsProps> = ({
  settings,
  onChange,
  onLaunch,
  contactCount,
  isSending,
  emailService,
  selectedContacts,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [testEmailSent, setTestEmailSent] = useState(false);
  const [testEmailError, setTestEmailError] = useState<string | null>(null);
  const [isSendingTest, setIsSendingTest] = useState(false);

  useEffect(() => {
    setIsAuthenticated(emailService.isAuthenticated());
  }, [emailService, settings.provider]);

  const handleAuthChange = useCallback((authed: boolean) => {
    setIsAuthenticated(authed);
  }, []);

  const handleSendTestEmail = async () => {
    if (!isAuthenticated || selectedContacts.length === 0) return;
    setIsSendingTest(true);
    setTestEmailError(null);
    try {
      const pSubject = settings.subject
        .replace(/\{name\}/g, selectedContacts[0].name)
        .replace(/\{company\}/g, selectedContacts[0].company)
        .replace(/\{title\}/g, selectedContacts[0].title)
        .replace(/\{email\}/g, selectedContacts[0].email);
      const pBody = settings.template
        .replace(/\{name\}/g, selectedContacts[0].name)
        .replace(/\{company\}/g, selectedContacts[0].company)
        .replace(/\{title\}/g, selectedContacts[0].title)
        .replace(/\{email\}/g, selectedContacts[0].email);
      const result = await emailService.sendEmail(selectedContacts[0], pSubject, pBody);
      if (result.success) {
        setTestEmailSent(true);
        setTimeout(() => setTestEmailSent(false), 5000);
      } else {
        setTestEmailError(result.error || "Failed to send test email");
      }
    } catch (err) {
      setTestEmailError(err instanceof Error ? err.message : "Failed to send test email");
    } finally {
      setIsSendingTest(false);
    }
  };

  const estimatedTime = Math.ceil((contactCount * settings.delayBetweenEmails) / 60);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Campaign Settings</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure authentication and sending preferences before launch.
        </p>
      </div>

      <div className="space-y-6">
        {/* Auth */}
        <div className="surface-raised p-6">
          <div className="flex items-center gap-2 mb-5">
            <Shield className="size-5 text-primary" />
            <h3 className="text-lg font-medium text-foreground">Email Provider</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {(["gmail", "outlook"] as const).map((p) => (
              <button
                key={p}
                onClick={() => onChange({ provider: p })}
                className={cn(
                  "flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left",
                  settings.provider === p
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground/30"
                )}
              >
                <div className={cn("size-10 rounded-lg flex items-center justify-center", p === "gmail" ? "bg-red-500" : "bg-blue-500")}>
                  <Mail className="size-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-foreground capitalize">{p}</p>
                  <p className="text-xs text-muted-foreground">
                    {p === "gmail" ? "Send via Gmail API" : "Send via Microsoft Graph"}
                  </p>
                </div>
              </button>
            ))}
          </div>

          <EmailAuthentication
            provider={settings.provider}
            onAuthChange={handleAuthChange}
            emailService={emailService}
          />
        </div>

        {/* Settings */}
        <div className="surface-raised p-6">
          <div className="flex items-center gap-2 mb-5">
            <Clock className="size-5 text-muted-foreground" />
            <h3 className="text-lg font-medium text-foreground">Sending Preferences</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="label mb-1.5 block">Delay between emails (seconds)</label>
              <input
                type="number"
                min={1}
                max={60}
                value={settings.delayBetweenEmails}
                onChange={(e) => onChange({ delayBetweenEmails: parseInt(e.target.value) || 5 })}
                className="input"
              />
              <p className="text-xs text-muted-foreground mt-1.5">Recommended: 5–10s to avoid spam detection</p>
            </div>

            <div>
              <label className="label mb-1.5 block">Campaign summary</label>
              <div className="surface p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Contacts</span>
                  <span className="font-medium text-foreground">{contactCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Est. time</span>
                  <span className="font-medium text-foreground">{estimatedTime} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Provider</span>
                  <span className="font-medium text-foreground capitalize">{settings.provider}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Test */}
        <div className="surface-raised p-6">
          <div className="flex items-center gap-2 mb-5">
            <Mail className="size-5 text-muted-foreground" />
            <h3 className="text-lg font-medium text-foreground">Test</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
            <div>
              <p className="text-sm text-muted-foreground mb-3">
                Send a test email to {selectedContacts.length > 0 ? selectedContacts[0].email : "verify your setup"}.
              </p>
              <button
                onClick={handleSendTestEmail}
                disabled={!isAuthenticated || testEmailSent || isSendingTest || selectedContacts.length === 0}
                className={cn(
                  "btn-md",
                  testEmailSent ? "btn-secondary text-success" : isSendingTest ? "btn-secondary opacity-50" : !isAuthenticated ? "btn-secondary opacity-50" : "btn-primary"
                )}
              >
                {isSendingTest ? "Sending..." : testEmailSent ? "✓ Test sent" : "Send test email"}
              </button>
              {testEmailError && <p className="text-xs text-destructive mt-2">{testEmailError}</p>}
            </div>

            <div className="rounded-lg border border-warning/30 bg-warning/5 p-4">
              <div className="flex gap-2">
                <AlertTriangle className="size-4 text-warning shrink-0 mt-0.5" />
                <div className="text-xs text-warning-foreground/80">
                  <p className="font-medium text-warning">Compliance reminder</p>
                  <p className="mt-1">Cold emailing requires CAN-SPAM and GDPR compliance. Ensure proper permissions and include unsubscribe options.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Launch */}
        <div className="flex justify-end">
          <button
            onClick={onLaunch}
            disabled={!isAuthenticated || isSending}
            className={cn(
              "btn-lg",
              !isAuthenticated ? "btn-secondary opacity-50 cursor-not-allowed" : isSending ? "btn-secondary cursor-not-allowed" : "btn-primary"
            )}
          >
            {isSending ? (
              <>Launching...</>
            ) : (
              <>
                <Rocket className="size-4" />
                Launch Campaign ({contactCount} emails)
              </>
            )}
          </button>
        </div>
        {!isAuthenticated && (
          <p className="text-xs text-destructive text-right mt-2">Connect your email provider to launch.</p>
        )}
      </div>
    </div>
  );
};

export default CampaignSettings;
