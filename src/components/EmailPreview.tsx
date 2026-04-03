import React, { useState } from "react";
import { Mail, X, ChevronLeft, ChevronRight, ArrowRight, Code } from "lucide-react";
import { Contact } from "../types/Contact";
import { cn } from "../lib/utils";

interface EmailPreviewProps {
  contacts: Contact[];
  template: string;
  subject: string;
  personalizeEmail: (template: string, contact: Contact) => string;
  onNext?: () => void;
  onClose?: () => void;
  isModal?: boolean;
}

const EmailPreview: React.FC<EmailPreviewProps> = ({
  contacts,
  template,
  subject,
  personalizeEmail,
  onNext,
  onClose,
  isModal = false,
}) => {
  const [index, setIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"preview" | "raw">("preview");

  const contact = contacts[index];
  if (!contact) return null;

  const pSubject = personalizeEmail(subject, contact);
  const pBody = personalizeEmail(template, contact);

  const next = () => setIndex((i) => (i + 1) % contacts.length);
  const prev = () => setIndex((i) => (i - 1 + contacts.length) % contacts.length);

  const content = (
    <div className={cn(isModal && "max-h-[75vh] overflow-y-auto")}>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Preview Emails</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          See how your personalized emails will look before sending.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Email preview */}
        <div className="lg:col-span-2">
          <div className="surface-raised overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="size-4" />
                <span>Email preview</span>
              </div>
              <div className="flex gap-1 rounded-md bg-muted p-0.5">
                <button
                  onClick={() => setViewMode("preview")}
                  className={cn(
                    "px-3 py-1 text-xs font-medium rounded transition-colors",
                    viewMode === "preview" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                  )}
                >
                  Rendered
                </button>
                <button
                  onClick={() => setViewMode("raw")}
                  className={cn(
                    "px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1",
                    viewMode === "raw" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                  )}
                >
                  <Code className="size-3" /> Raw
                </button>
              </div>
            </div>

            <div className="p-5">
              {viewMode === "preview" ? (
                <div className="space-y-4">
                  <div className="space-y-2 border-b border-border pb-4">
                    <div className="flex gap-2 text-sm">
                      <span className="w-14 shrink-0 text-muted-foreground">To:</span>
                      <span className="text-foreground">{contact.email}</span>
                    </div>
                    <div className="flex gap-2 text-sm">
                      <span className="w-14 shrink-0 text-muted-foreground">Subject:</span>
                      <span className="font-medium text-foreground">{pSubject}</span>
                    </div>
                  </div>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/80 font-sans">
                    {pBody}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Subject</p>
                    <pre className="text-xs font-mono bg-muted p-3 rounded-lg overflow-x-auto text-foreground">{pSubject}</pre>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Body</p>
                    <pre className="text-xs font-mono bg-muted p-3 rounded-lg overflow-x-auto text-foreground whitespace-pre-wrap">{pBody}</pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Contact card */}
          <div className="surface-raised p-4">
            <h3 className="text-sm font-medium text-foreground mb-3">Current contact</h3>
            <div className="space-y-2.5 text-sm">
              {[
                { label: "Name", value: contact.name },
                { label: "Company", value: contact.company },
                { label: "Title", value: contact.title },
                { label: "Email", value: contact.email },
              ].map((field) => (
                <div key={field.label} className="flex justify-between">
                  <span className="text-muted-foreground">{field.label}</span>
                  <span className="font-medium text-foreground truncate ml-3">{field.value}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
              <button onClick={prev} disabled={contacts.length <= 1} className="btn-ghost btn-sm disabled:opacity-30">
                <ChevronLeft className="size-3.5" /> Prev
              </button>
              <span className="text-xs text-muted-foreground tabular-nums">{index + 1} / {contacts.length}</span>
              <button onClick={next} disabled={contacts.length <= 1} className="btn-ghost btn-sm disabled:opacity-30">
                Next <ChevronRight className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Variables */}
          <div className="surface-raised p-4">
            <h3 className="text-sm font-medium text-foreground mb-3">Variables replaced</h3>
            <div className="space-y-1.5">
              {["{name}", "{company}", "{title}", "{email}"].map((v) => (
                <div key={v} className="flex items-center justify-between text-xs">
                  <code className="font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{v}</code>
                  <span className="text-success">✓</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {!isModal && onNext && (
        <div className="mt-6 flex justify-end">
          <button onClick={onNext} className="btn-lg btn-primary">
            Configure Campaign <ArrowRight className="size-4" />
          </button>
        </div>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
        <div className="surface-overlay w-full max-w-5xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card/95 backdrop-blur px-6 py-3">
            <h3 className="font-semibold text-foreground">Email Preview</h3>
            {onClose && (
              <button onClick={onClose} className="btn-ghost btn-sm">
                <X className="size-4" />
              </button>
            )}
          </div>
          <div className="p-6">{content}</div>
        </div>
      </div>
    );
  }

  return content;
};

export default EmailPreview;
