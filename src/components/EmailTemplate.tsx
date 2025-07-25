import React, { useState } from "react";
import { Mail, Sparkles, RefreshCw, Eye, Save } from "lucide-react";

interface EmailSettings {
  subject: string;
  template: string;
  provider: "gmail" | "outlook";
  delayBetweenEmails: number;
}

interface EmailTemplateProps {
  settings: EmailSettings;
  onChange: (settings: Partial<EmailSettings>) => void;
  onNext: () => void;
}

const EmailTemplate: React.FC<EmailTemplateProps> = ({
  settings,
  onChange,
  onNext,
}) => {
  const [activeTab, setActiveTab] = useState<"compose" | "variables">(
    "compose"
  );
  const [isSaving, setIsSaving] = useState(false);

  const templateVariables = [
    {
      var: "{name}",
      description: "HR person's full name",
      example: "John Smith",
    },
    { var: "{company}", description: "Company name", example: "TechCorp Inc." },
    {
      var: "{title}",
      description: "Job title/position",
      example: "Senior HR Manager",
    },
    {
      var: "{email}",
      description: "Email address",
      example: "john@techcorp.com",
    },
  ];

  const emailTemplates = [
    {
      name: "Partnership Focused",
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
    },
    {
      name: "Service Offering",
      subject: "Streamlining HR Operations at {company}",
      template: `Hi {name},

I hope you're having a great day. I'm [Your Name] from [Your Company], and I specialize in helping companies like {company} optimize their HR processes.

Given your role as {title}, I thought you might be interested in learning about how we've helped similar organizations reduce hiring time by 40% while improving candidate quality.

Our solutions are specifically designed for companies in your industry, and I'd love to share some case studies that might be relevant to {company}'s current challenges.

Would you be available for a quick 10-minute call this week to discuss how we might be able to support your team?

Looking forward to connecting,
[Your Name]`,
    },
    {
      name: "Talent Solutions",
      subject: "Solving {company}'s Talent Challenges",
      template: `Hello {name},

I hope this message finds you well. My name is [Your Name], and I work with companies to solve their most pressing talent acquisition challenges.

I've been researching {company} and was impressed by your recent growth and market position. As {title}, you're likely facing the challenge of scaling your team while maintaining quality standards.

We've developed a proven methodology that has helped companies similar to {company} improve their hiring efficiency by 50% while reducing time-to-hire significantly.

I'd love to share a brief case study that might resonate with your current situation. Would you be open to a 15-minute conversation this week?

Best regards,
[Your Name]
[Your Company]`,
    },
    {
      name: "Software Developer Outreach",
      subject: "Exceptional Software Developer Available - {company}",
      template: `Hi {name},

I hope this email finds you well. I'm [Your Name], a software developer with [X years] of experience in [Your Tech Stack/Specialization].

I've been following {company}'s work, particularly [specific project/product/achievement], and I'm genuinely impressed by your team's technical innovation and impact in the industry.

Here's what I bring to the table:
• [X years] of experience in [Primary Tech Stack]
• Proven track record of [specific achievement/metric]
• Experience with [relevant technologies/frameworks]
• Strong focus on [clean code/performance/scalability]

I'm currently exploring new opportunities where I can contribute to meaningful projects and grow alongside a talented team. {company} stands out to me because of [specific reason related to company/culture/tech].

I'd love to learn more about your current technical challenges and discuss how my skills in [specific area] could add value to your team.

Would you be open to a brief 15-minute conversation this week? I'm happy to share my portfolio and discuss how I might contribute to {company}'s continued success.

Best regards,
[Your Name]
[Your Portfolio/LinkedIn]
[Your Phone Number]

P.S. I've attached my resume and would be happy to walk through any specific projects that might be relevant to your current needs.`,
    },
  ];

  const handleTemplateLoad = (template: (typeof emailTemplates)[0]) => {
    onChange({
      subject: template.subject,
      template: template.template,
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate saving
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
  };

  const insertVariable = (variable: string) => {
    const textarea = document.getElementById(
      "email-template"
    ) as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const text = settings.template;
      const newText = text.substring(0, start) + variable + text.substring(end);
      onChange({ template: newText });

      // Set cursor position after the inserted variable
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd =
          start + variable.length;
        textarea.focus();
      }, 0);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Customize Your Email Template
        </h2>
        <p className="text-gray-600">
          Create a personalized cold email template with dynamic variables for
          each contact.
        </p>
      </div>

      {/* Template Selection */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Start Templates
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {emailTemplates.map((template, index) => (
            <div
              key={index}
              className="border border-gray-200 rounded-xl p-4 hover:border-blue-300 transition-colors"
            >
              <h4 className="font-medium text-gray-900 mb-2">
                {template.name}
              </h4>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {template.subject}
              </p>
              <button
                onClick={() => handleTemplateLoad(template)}
                className="w-full px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
              >
                Use This Template
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Email Composer */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="border-b border-gray-200">
              <div className="flex">
                <button
                  onClick={() => setActiveTab("compose")}
                  className={`px-6 py-4 font-medium text-sm ${
                    activeTab === "compose"
                      ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Mail className="h-4 w-4 inline mr-2" />
                  Compose
                </button>
                <button
                  onClick={() => setActiveTab("variables")}
                  className={`px-6 py-4 font-medium text-sm ${
                    activeTab === "variables"
                      ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Sparkles className="h-4 w-4 inline mr-2" />
                  Variables
                </button>
              </div>
            </div>

            <div className="p-6">
              {activeTab === "compose" ? (
                <div className="space-y-6">
                  {/* Subject Line */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Subject Line
                    </label>
                    <input
                      type="text"
                      value={settings.subject}
                      onChange={(e) => onChange({ subject: e.target.value })}
                      placeholder="Enter your email subject line..."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Use variables like {"{company}"} to personalize the
                      subject
                    </p>
                  </div>

                  {/* Email Body */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Template
                    </label>
                    <textarea
                      id="email-template"
                      value={settings.template}
                      onChange={(e) => onChange({ template: e.target.value })}
                      placeholder="Write your email template here..."
                      rows={15}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Use the Variables tab to insert dynamic content
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">
                    Available Variables
                  </h4>
                  <p className="text-sm text-gray-600">
                    Click on any variable to insert it into your template at the
                    cursor position.
                  </p>
                  <div className="space-y-3">
                    {templateVariables.map((variable, index) => (
                      <div
                        key={index}
                        className="border border-gray-200 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <code className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-mono">
                              {variable.var}
                            </code>
                            <p className="text-sm text-gray-600 mt-2">
                              {variable.description}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Example: {variable.example}
                            </p>
                          </div>
                          <button
                            onClick={() => insertVariable(variable.var)}
                            className="ml-4 px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                          >
                            Insert
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Email Provider */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="font-medium text-gray-900 mb-4">Email Provider</h3>
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="provider"
                  value="gmail"
                  checked={settings.provider === "gmail"}
                  onChange={(e) =>
                    onChange({ provider: e.target.value as "gmail" })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-3 text-gray-700">Gmail</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="provider"
                  value="outlook"
                  checked={settings.provider === "outlook"}
                  onChange={(e) =>
                    onChange({ provider: e.target.value as "outlook" })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <span className="ml-3 text-gray-700">Outlook</span>
              </label>
            </div>
          </div>

          {/* Sending Delay */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="font-medium text-gray-900 mb-4">Sending Settings</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Delay Between Emails (seconds)
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={settings.delayBetweenEmails}
                onChange={(e) =>
                  onChange({
                    delayBetweenEmails: parseInt(e.target.value) || 5,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Recommended: 5-10 seconds to avoid spam detection
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium flex items-center justify-center"
            >
              {isSaving ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {isSaving ? "Saving..." : "Save Template"}
            </button>

            <button
              onClick={onNext}
              className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-xl hover:from-blue-700 hover:to-green-700 transition-all duration-300 font-medium flex items-center justify-center shadow-lg hover:shadow-xl"
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview Emails
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailTemplate;
