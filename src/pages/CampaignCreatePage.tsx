import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Upload, Users, FileText, Eye, Settings, Rocket, Check } from "lucide-react";
import { toast } from "sonner";
import Layout from "../components/layout/Layout";
import FileUpload from "../components/FileUpload";
import ContactList from "../components/ContactList";
import EmailTemplate from "../components/EmailTemplate";
import EmailPreview from "../components/EmailPreview";
import CampaignSettings from "../components/CampaignSettings";
import { campaigns, contacts as contactsApi } from "../services/api";
import { EmailService } from "../services/emailService";
import { Contact } from "../types/Contact";
import { cn } from "../lib/utils";

const STEPS = [
  { id: 1, title: "Upload", icon: Upload },
  { id: 2, title: "Review", icon: Users },
  { id: 3, title: "Template", icon: FileText },
  { id: 4, title: "Preview", icon: Eye },
  { id: 5, title: "Settings", icon: Settings },
  { id: 6, title: "Launch", icon: Rocket },
];

const CampaignCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [campaignName, setCampaignName] = useState("");
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContacts, setSelectedContacts] = useState<Contact[]>([]);
  const emailServiceRef = React.useRef(new EmailService());
  const [emailSettings, setEmailSettings] = useState({
    subject: "Exploring Partnership Opportunities with {company}",
    template: `Dear {name},\n\nI hope this email finds you well. I'm reaching out from [Your Company] after following {company}'s impressive growth.\n\nI believe there might be exciting collaboration opportunities between our organizations.\n\nWould you be open to a brief 15-minute call next week?\n\nBest regards,\n[Your Name]`,
    provider: "gmail" as "gmail" | "outlook",
    delayBetweenEmails: 5,
  });
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleContactsUploaded = async (uploadedContacts: Contact[]) => {
    if (!campaignId) {
      setIsLoading(true);
      try {
        const { campaign } = await campaigns.create({
          name: campaignName || "Untitled Campaign",
          provider: emailSettings.provider.toUpperCase() as "GMAIL" | "OUTLOOK",
          delaySeconds: emailSettings.delayBetweenEmails,
          subjectTemplate: emailSettings.subject,
          bodyTemplate: emailSettings.template,
        });
        setCampaignId(campaign.id);
        await contactsApi.upload(campaign.id, {
          contacts: uploadedContacts.map(({ name, email, title, company }) => ({ name, email, title, company })),
        });
        toast.success(`Campaign created with ${uploadedContacts.length} contacts`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create campaign");
        setIsLoading(false);
        return;
      }
      setIsLoading(false);
    }
    setContacts(uploadedContacts);
    setCurrentStep(2);
  };

  const handleEmailSettingsChange = (settings: Partial<typeof emailSettings>) => {
    setEmailSettings((prev) => ({ ...prev, ...settings }));
  };

  const personalizeEmail = (template: string, contact: Contact) => {
    return template
      .replace(/\{name\}/g, contact.name)
      .replace(/\{company\}/g, contact.company)
      .replace(/\{title\}/g, contact.title)
      .replace(/\{email\}/g, contact.email);
  };

  const handleSendCampaign = async () => {
    if (!campaignId) return;
    setIsSending(true);
    try {
      // Update campaign with final settings
      await campaigns.update(campaignId, {
        subjectTemplate: emailSettings.subject,
        bodyTemplate: emailSettings.template,
        provider: emailSettings.provider.toUpperCase() as "GMAIL" | "OUTLOOK",
        delaySeconds: emailSettings.delayBetweenEmails,
      });
      await campaigns.launch(campaignId);
      toast.success("Campaign launched successfully!");
      navigate(`/campaigns/${campaignId}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to launch campaign");
    } finally {
      setIsSending(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div>
            <div className="mb-6">
              <label className="label mb-1.5 block">Campaign name</label>
              <input
                type="text"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                placeholder="e.g., Q1 Outreach - Tech Companies"
                className="input max-w-md"
              />
            </div>
            <FileUpload onContactsUploaded={handleContactsUploaded} />
          </div>
        );
      case 2:
        return (
          <ContactList
            contacts={contacts}
            onNext={() => setCurrentStep(3)}
            onPreview={(c) => setPreviewContact(c)}
            onSelectionChange={setSelectedContacts}
          />
        );
      case 3:
        return (
          <EmailTemplate
            settings={emailSettings}
            onChange={handleEmailSettingsChange}
            onNext={() => setCurrentStep(4)}
          />
        );
      case 4:
        return (
          <EmailPreview
            contacts={contacts}
            template={emailSettings.template}
            subject={emailSettings.subject}
            personalizeEmail={personalizeEmail}
            onNext={() => setCurrentStep(5)}
          />
        );
      case 5:
        return (
          <CampaignSettings
            settings={emailSettings}
            onChange={handleEmailSettingsChange}
            onLaunch={handleSendCampaign}
            contactCount={selectedContacts.length}
            isSending={isSending}
            emailService={emailServiceRef.current}
            selectedContacts={selectedContacts}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Layout>
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="surface-overlay p-6 flex items-center gap-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />
            <span className="text-sm text-foreground">Creating campaign...</span>
          </div>
        </div>
      )}

      {/* Step indicator */}
      <div className="mb-8">
        <nav className="flex items-center justify-between" aria-label="Progress">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.id;
            const isCompleted = currentStep > step.id;
            const isAccessible = currentStep >= step.id;

            return (
              <div key={step.id} className="flex flex-1 flex-col items-center">
                <button
                  onClick={() => isAccessible && setCurrentStep(step.id)}
                  disabled={!isAccessible}
                  className={cn(
                    "group relative flex size-10 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300",
                    isCompleted
                      ? "border-primary bg-primary text-primary-foreground"
                      : isActive
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground",
                    !isAccessible && "opacity-40"
                  )}
                >
                  {isCompleted ? <Check className="size-4" /> : <Icon className="size-4" />}
                </button>
                <p className={cn(
                  "mt-2 text-xs font-medium hidden sm:block",
                  isActive ? "text-foreground" : isCompleted ? "text-primary" : "text-muted-foreground"
                )}>
                  {step.title}
                </p>
                {index < STEPS.length - 1 && (
                  <div className="mx-2 hidden h-px flex-1 bg-border sm:block" />
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Back button */}
      {currentStep > 1 && currentStep < 6 && (
        <button
          onClick={() => setCurrentStep((s) => s - 1)}
          className="btn-ghost btn-sm mb-4"
        >
          <ArrowLeft className="size-4" /> Back
        </button>
      )}

      <div className="animate-in">
        {renderStepContent()}
      </div>

      {/* Preview modal */}
      {previewContact && (
        <EmailPreview
          contacts={[previewContact]}
          template={emailSettings.template}
          subject={emailSettings.subject}
          personalizeEmail={personalizeEmail}
          onClose={() => setPreviewContact(null)}
          isModal={true}
        />
      )}
    </Layout>
  );
};

export default CampaignCreatePage;
