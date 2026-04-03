import React, { useState, useCallback, useRef } from "react";
import { FileText, Plus, Mail, ArrowRight } from "lucide-react";
import { EmailSettings } from "../types/emailSettings";
import { cn } from "../lib/utils";

const TEMPLATES = [
  {
    id: "partnership",
    name: "Partnership",
    subject: "Exploring Partnership Opportunities with {company}",
    body: `Dear {name},\n\nI hope this email finds you well. I'm reaching out from [Your Company] after following {company}'s impressive growth in the industry.\n\nI believe there might be exciting collaboration opportunities between our organizations. At [Your Company], we specialize in [Your Service/Product], and our expertise could provide significant value to {company}'s initiatives.\n\nWould you be open to a brief 15-minute call next week to explore how we might support {company}'s continued success?\n\nBest regards,\n[Your Name]\n[Your Title]`,
  },
  {
    id: "service",
    name: "Service Offering",
    subject: "How we can help {company} scale faster",
    body: `Hi {name},\n\nI noticed {company} has been expanding rapidly — congratulations on the progress.\n\nAt [Your Company], we help organizations like yours streamline operations and accelerate growth. I'd love to share how we've helped similar companies achieve measurable results.\n\nAre you available for a quick chat this week?\n\nBest,\n[Your Name]`,
  },
  {
    id: "talent",
    name: "Talent Solutions",
    subject: "Talent acquisition support for {company}",
    body: `Dear {name},\n\nAs {company} continues to grow, finding the right talent becomes increasingly critical.\n\nWe specialize in connecting top-tier professionals with forward-thinking organizations. I'd welcome the opportunity to learn about {company}'s hiring needs and share how we can help.\n\nWould next Tuesday or Wednesday work for a brief conversation?\n\nKind regards,\n[Your Name]`,
  },
  {
    id: "developer",
    name: "Developer Outreach",
    subject: "Building something great at {company}?",
    body: `Hey {name},\n\nI've been following what {company} is building and I'm genuinely impressed by your technical approach.\n\nWe work with engineering teams to [specific value proposition]. I think there could be real synergy here.\n\nOpen to a quick intro call?\n\nCheers,\n[Your Name]`,
  },
];

const VARIABLES = [
  { tag: "{name}", desc: "Contact's full name", example: "Sarah Chen" },
  { tag: "{company}", desc: "Company name", example: "Acme Corp" },
  { tag: "{title}", desc: "Job title", example: "VP of Engineering" },
  { tag: "{email}", desc: "Email address", example: "sarah@acme.com" },
];

interface EmailTemplateProps {
  settings: EmailSettings;
  onChange: (settings: Partial<EmailSettings>) => void;
  onNext: () => void;
}

const EmailTemplate: React.FC<EmailTemplateProps> = ({ settings, onChange, onNext }) => {
  const [activeTab, setActiveTab] = useState<"compose" | "templates" | "variables">("compose");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertVariable = useCallback((tag: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const value = textarea.value;
    const newValue = value.substring(0, start) + tag + value.substring(end);
    onChange({ template: newValue });
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + tag.length;
    }, 0);
  }, [onChange]);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Email Template</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Compose your email or choose from pre-built templates.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-muted p-1 mb-6 w-fit">
        {(["compose", "templates", "variables"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-1.5 text-sm font-medium rounded-md transition-all capitalize",
              activeTab === tab
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main editor */}
        <div className="lg:col-span-2 space-y-4">
          <div>
            <label className="label mb-1.5 block">Subject line</label>
            <div className="flex items-center gap-2">
              <Mail className="size-4 text-muted-foreground shrink-0" />
              <input
                type="text"
                value={settings.subject}
                onChange={(e) => onChange({ subject: e.target.value })}
                className="input flex-1"
                placeholder="Email subject..."
              />
            </div>
          </div>

          <div>
            <label className="label mb-1.5 block">Email body</label>
            <textarea
              ref={textareaRef}
              value={settings.template}
              onChange={(e) => onChange({ template: e.target.value })}
              rows={14}
              className="input resize-none font-mono text-sm leading-relaxed"
              placeholder="Write your email..."
            />
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="label mb-1.5 block">Delay between emails (seconds)</label>
              <input
                type="number"
                min={1}
                max={60}
                value={settings.delayBetweenEmails}
                onChange={(e) => onChange({ delayBetweenEmails: parseInt(e.target.value) || 5 })}
                className="input w-32"
              />
            </div>
            <div className="flex-1">
              <label className="label mb-1.5 block">Provider</label>
              <div className="flex gap-2">
                {(["gmail", "outlook"] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => onChange({ provider: p })}
                    className={cn(
                      "btn-sm flex-1 capitalize",
                      settings.provider === p ? "btn-primary" : "btn-secondary"
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {activeTab === "templates" && (
            <div className="surface-raised p-4">
              <h3 className="text-sm font-medium text-foreground mb-3">Templates</h3>
              <div className="space-y-2">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      onChange({ subject: t.subject, template: t.body });
                      setActiveTab("compose");
                    }}
                    className="w-full text-left p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="size-4 text-muted-foreground" />
                      <span className="text-sm font-medium text-foreground">{t.name}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 truncate">{t.subject}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === "variables" && (
            <div className="surface-raised p-4">
              <h3 className="text-sm font-medium text-foreground mb-3">Variables</h3>
              <div className="space-y-2">
                {VARIABLES.map((v) => (
                  <div key={v.tag} className="p-3 rounded-lg border border-border">
                    <div className="flex items-center justify-between mb-1">
                      <code className="text-xs bg-muted px-1.5 py-0.5 rounded text-primary font-mono">{v.tag}</code>
                      <button onClick={() => insertVariable(v.tag)} className="btn-ghost btn-sm">
                        <Plus className="size-3" />
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">{v.desc}</p>
                    <p className="text-xs text-muted-foreground/60 mt-0.5">e.g., {v.example}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "compose" && (
            <div className="surface-raised p-4">
              <h3 className="text-sm font-medium text-foreground mb-3">Quick insert</h3>
              <div className="flex flex-wrap gap-1.5">
                {VARIABLES.map((v) => (
                  <button
                    key={v.tag}
                    onClick={() => insertVariable(v.tag)}
                    className="text-xs font-mono bg-muted hover:bg-accent text-primary px-2 py-1 rounded transition-colors"
                  >
                    {v.tag}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button onClick={onNext} className="btn-lg btn-primary">
          Preview Emails <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  );
};

export default EmailTemplate;
