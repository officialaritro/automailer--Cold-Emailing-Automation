import React, { useState } from "react";
import {
  Upload,
  Mail,
  Users,
  Settings,
  Play,
  Eye,
  CheckCircle,
} from "lucide-react";
import FileUpload from "./components/FileUpload";
import ContactList from "./components/ContactList";
import EmailTemplate from "./components/EmailTemplate";
import EmailPreview from "./components/EmailPreview";
import CampaignSettings from "./components/CampaignSettings";
import Dashboard from "./components/Dashboard";
import ThemeToggle from "./components/ThemeToggle";
import { ThemeProvider } from "./contexts/ThemeContext";

interface Contact {
  id: number;
  name: string;
  email: string;
  title: string;
  company: string;
}

interface EmailSettings {
  subject: string;
  template: string;
  provider: "gmail" | "outlook";
  delayBetweenEmails: number;
}

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [emailSettings, setEmailSettings] = useState<EmailSettings>({
    subject: "Exploring Partnership Opportunities with {company}",
    template: `Dear {name},

I hope this email finds you well. My name is [Your Name] and I'm reaching out from [Your Company].

I've been following {company}'s impressive growth and innovation in the industry, and I believe there might be some exciting collaboration opportunities between our organizations.

At [Your Company], we specialize in [Your Service/Product], and I think our expertise could provide significant value to {company}'s talent acquisition and HR initiatives.

Would you be open to a brief 15-minute call next week to explore how we might support {company}'s continued success?

Best regards,
[Your Name]
[Your Title]
[Your Company]
[Your Contact Information]`,
    provider: "gmail",
    delayBetweenEmails: 5,
  });
  const [previewContact, setPreviewContact] = useState<Contact | null>(null);
  const [isSending, setIsSending] = useState(false);

  const steps = [
    {
      id: 1,
      title: "Upload Contacts",
      icon: Upload,
      description: "Import your Excel file with HR contacts",
    },
    {
      id: 2,
      title: "Review Contacts",
      icon: Users,
      description: "Verify extracted contact information",
    },
    {
      id: 3,
      title: "Email Template",
      icon: Mail,
      description: "Customize your cold email template",
    },
    {
      id: 4,
      title: "Preview & Test",
      icon: Eye,
      description: "Preview personalized emails",
    },
    {
      id: 5,
      title: "Campaign Settings",
      icon: Settings,
      description: "Configure sending preferences",
    },
    {
      id: 6,
      title: "Launch Campaign",
      icon: Play,
      description: "Send emails and track progress",
    },
  ];

  const handleContactsUploaded = (uploadedContacts: Contact[]) => {
    setContacts(uploadedContacts);
    setCurrentStep(2);
  };

  const handleEmailSettingsChange = (settings: Partial<EmailSettings>) => {
    setEmailSettings((prev) => ({ ...prev, ...settings }));
  };

  const handlePreviewEmail = (contact: Contact) => {
    setPreviewContact(contact);
  };

  const personalizeEmail = (template: string, contact: Contact) => {
    return template
      .replace(/\{name\}/g, contact.name)
      .replace(/\{company\}/g, contact.company)
      .replace(/\{title\}/g, contact.title)
      .replace(/\{email\}/g, contact.email);
  };

  const handleSendCampaign = async () => {
    setIsSending(true);
    // Simulate sending process
    setTimeout(() => {
      setIsSending(false);
      setCurrentStep(6);
    }, 3000);
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <FileUpload onContactsUploaded={handleContactsUploaded} />;
      case 2:
        return (
          <ContactList
            contacts={contacts}
            onNext={() => setCurrentStep(3)}
            onPreview={handlePreviewEmail}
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
            contactCount={contacts.length}
            isSending={isSending}
          />
        );
      case 6:
        return <Dashboard contacts={contacts} />;
      default:
        return null;
    }
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-dark-900 dark:via-dark-800 dark:to-dark-900 transition-colors duration-300">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="text-center mb-12 relative">
            {/* Theme Toggle */}
            <div className="absolute top-0 right-0">
              <ThemeToggle />
            </div>

            <div className="flex items-center justify-center mb-6 animate-fade-in">
              <div className="bg-gradient-to-r from-primary-600 to-green-600 p-4 rounded-2xl shadow-2xl dark:shadow-primary-500/20 animate-bounce-subtle">
                <Mail className="h-10 w-10 text-white" />
              </div>
            </div>

            <div className="animate-slide-up">
              <h1 className="text-6xl font-display font-bold bg-gradient-to-r from-primary-600 via-purple-600 to-green-600 bg-clip-text text-transparent mb-4 tracking-tight">
                automailer<span className="text-primary-500">.</span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto font-medium leading-relaxed">
                Streamline your cold outreach with intelligent email automation
                <br />
                <span className="text-primary-600 dark:text-primary-400 font-semibold">
                  Built for modern HR professionals
                </span>
              </p>
            </div>
          </div>

          {/* Progress Steps */}
          <div className="mb-12">
            <div className="max-w-6xl mx-auto px-4">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 lg:gap-4">
                {steps.map((step, index) => {
                  const Icon = step.icon;
                  const isActive = currentStep === step.id;
                  const isCompleted = currentStep > step.id;
                  const isAccessible = currentStep >= step.id;

                  return (
                    <div
                      key={step.id}
                      className="flex flex-col items-center relative group"
                    >
                      {/* Connection Line - Hidden on mobile, shown on larger screens */}
                      {index > 0 && (
                        <div className="hidden lg:block absolute -left-8 xl:-left-12 top-8 w-16 xl:w-24 h-1 rounded-full transition-all duration-500">
                          <div
                            className={`h-full rounded-full ${
                              isCompleted
                                ? "bg-gradient-to-r from-green-400 to-green-600"
                                : "bg-gray-200 dark:bg-dark-700"
                            }`}
                          />
                        </div>
                      )}

                      <div
                        className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 cursor-pointer mb-3 ${
                          isCompleted
                            ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-xl shadow-green-500/30 scale-105"
                            : isActive
                            ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-xl shadow-primary-500/30 scale-105"
                            : isAccessible
                            ? "bg-white dark:bg-dark-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-700 shadow-lg border border-gray-200 dark:border-dark-600 hover:scale-105"
                            : "bg-gray-100 dark:bg-dark-800 text-gray-400 dark:text-gray-600 border border-gray-200 dark:border-dark-700"
                        }`}
                        onClick={() => isAccessible && setCurrentStep(step.id)}
                      >
                        {isCompleted ? (
                          <CheckCircle className="h-8 w-8" />
                        ) : (
                          <Icon className="h-8 w-8" />
                        )}
                      </div>

                      <div className="text-center max-w-[120px]">
                        <p
                          className={`font-semibold text-sm mb-1 transition-colors duration-300 ${
                            isActive
                              ? "text-primary-600 dark:text-primary-400"
                              : isCompleted
                              ? "text-green-600 dark:text-green-400"
                              : "text-gray-700 dark:text-gray-300"
                          }`}
                        >
                          {step.title}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="max-w-6xl mx-auto">
            <div className="bg-white dark:bg-dark-800 rounded-3xl shadow-2xl dark:shadow-dark-900/50 p-8 border border-gray-100 dark:border-dark-700 backdrop-blur-sm">
              {renderStepContent()}
            </div>
          </div>

          {/* Email Preview Modal */}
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
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;
