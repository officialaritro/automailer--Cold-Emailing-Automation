import React, { useState } from "react";
import {
  Settings,
  Send,
  Shield,
  Clock,
  Mail,
  AlertTriangle,
} from "lucide-react";

interface EmailSettings {
  subject: string;
  template: string;
  provider: "gmail" | "outlook";
  delayBetweenEmails: number;
}

interface CampaignSettingsProps {
  settings: EmailSettings;
  onChange: (settings: Partial<EmailSettings>) => void;
  onLaunch: () => void;
  contactCount: number;
  isSending: boolean;
}

const CampaignSettings: React.FC<CampaignSettingsProps> = ({
  settings,
  onChange,
  onLaunch,
  contactCount,
  isSending,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [testEmailSent, setTestEmailSent] = useState(false);

  const handleConnect = async () => {
    // Simulate OAuth connection
    setIsAuthenticated(true);
  };

  const handleSendTestEmail = async () => {
    // Simulate sending test email
    setTestEmailSent(true);
    setTimeout(() => setTestEmailSent(false), 3000);
  };

  const estimatedTime = Math.ceil(
    (contactCount * settings.delayBetweenEmails) / 60
  );

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-gray-100 mb-4">
          Configure Your Campaign
        </h2>
        <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed">
          Set up authentication and final settings before launching your email
          campaign.
        </p>
      </div>

      <div className="space-y-8">
        {/* Email Provider Authentication */}
        <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-xl p-6">
          <div className="flex items-center mb-6">
            <Shield className="h-6 w-6 text-primary-600 mr-3" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              Email Provider Authentication
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              className={`border-2 rounded-xl p-6 transition-all ${
                settings.provider === "gmail"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center mr-3">
                  <Mail className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Gmail</h4>
                  <p className="text-sm text-gray-500">Send via Gmail SMTP</p>
                </div>
              </div>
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
                <span className="ml-3 text-gray-700">Use Gmail</span>
              </label>
            </div>

            <div
              className={`border-2 rounded-xl p-6 transition-all ${
                settings.provider === "outlook"
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center mr-3">
                  <Mail className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Outlook</h4>
                  <p className="text-sm text-gray-500">Send via Outlook SMTP</p>
                </div>
              </div>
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
                <span className="ml-3 text-gray-700">Use Outlook</span>
              </label>
            </div>
          </div>

          <div className="mt-6">
            {!isAuthenticated ? (
              <button
                onClick={handleConnect}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium flex items-center justify-center"
              >
                <Shield className="h-5 w-5 mr-2" />
                Connect to {settings.provider === "gmail" ? "Gmail" : "Outlook"}
              </button>
            ) : (
              <div className="flex items-center justify-center p-4 bg-green-50 border border-green-200 rounded-xl">
                <Shield className="h-5 w-5 text-green-600 mr-2" />
                <span className="text-green-700 font-medium">
                  Successfully connected to{" "}
                  {settings.provider === "gmail" ? "Gmail" : "Outlook"}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Campaign Settings */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center mb-6">
            <Settings className="h-6 w-6 text-green-600 mr-3" />
            <h3 className="text-xl font-semibold text-gray-900">
              Campaign Settings
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Delay Between Emails (seconds)
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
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
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Recommended: 5-10 seconds to avoid spam detection
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Campaign Summary
              </label>
              <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Contacts:</span>
                  <span className="font-medium text-gray-900">
                    {contactCount}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Estimated Time:</span>
                  <span className="font-medium text-gray-900">
                    {estimatedTime} minutes
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Provider:</span>
                  <span className="font-medium text-gray-900 capitalize">
                    {settings.provider}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Test Email */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center mb-6">
            <Mail className="h-6 w-6 text-purple-600 mr-3" />
            <h3 className="text-xl font-semibold text-gray-900">
              Test Your Setup
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <p className="text-gray-600 mb-4">
                Send a test email to yourself to verify everything is working
                correctly before launching the full campaign.
              </p>
              <button
                onClick={handleSendTestEmail}
                disabled={!isAuthenticated || testEmailSent}
                className={`px-6 py-3 rounded-xl font-medium transition-colors ${
                  testEmailSent
                    ? "bg-green-100 text-green-700 cursor-not-allowed"
                    : !isAuthenticated
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-purple-600 text-white hover:bg-purple-700"
                }`}
              >
                {testEmailSent ? "✓ Test Email Sent" : "Send Test Email"}
              </button>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-yellow-800">
                    Important Reminder
                  </p>
                  <p className="text-yellow-700 mt-1">
                    Cold emailing requires compliance with CAN-SPAM Act and
                    GDPR. Ensure you have proper permissions and include
                    unsubscribe options.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Launch Campaign */}
        <div className="text-center">
          <button
            onClick={onLaunch}
            disabled={!isAuthenticated || isSending}
            className={`px-12 py-4 rounded-xl font-semibold text-lg transition-all duration-300 ${
              !isAuthenticated
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : isSending
                ? "bg-yellow-500 text-white cursor-not-allowed"
                : "bg-gradient-to-r from-green-600 to-blue-600 text-white hover:from-green-700 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105"
            }`}
          >
            {isSending ? (
              <div className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                Launching Campaign...
              </div>
            ) : (
              <div className="flex items-center">
                <Send className="h-5 w-5 mr-3" />
                Launch Campaign ({contactCount} emails)
              </div>
            )}
          </button>

          {!isAuthenticated && (
            <p className="text-sm text-red-600 mt-3">
              Please connect to your email provider before launching the
              campaign.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CampaignSettings;
