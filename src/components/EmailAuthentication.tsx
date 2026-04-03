import React, { useState, useEffect } from "react";
import { Mail, Shield, AlertCircle, CheckCircle, LogOut } from "lucide-react";
import { type ComponentType } from "react";
import { EmailService } from "../services/emailService";
import { GmailProvider } from "../services/gmailProvider";
import { OutlookProvider } from "../services/outlookProvider";

interface EmailAuthenticationProps {
  provider: "gmail" | "outlook";
  onAuthChange: (isAuthenticated: boolean) => void;
  emailService: EmailService;
}

const EmailAuthentication: React.FC<EmailAuthenticationProps> = ({
  provider,
  onAuthChange,
  emailService,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // You need to set these in your environment variables or config
  const GMAIL_CLIENT_ID = import.meta.env.VITE_GMAIL_CLIENT_ID || "";
  const GMAIL_API_KEY = import.meta.env.VITE_GMAIL_API_KEY || "";
  const OUTLOOK_CLIENT_ID = import.meta.env.VITE_OUTLOOK_CLIENT_ID || "";

  useEffect(() => {
    // Initialize the appropriate provider
    if (provider === "gmail") {
      emailService.setProvider(
        new GmailProvider(GMAIL_CLIENT_ID, GMAIL_API_KEY)
      );
    } else {
      emailService.setProvider(new OutlookProvider(OUTLOOK_CLIENT_ID));
    }

    // Check if already authenticated
    const authenticated = emailService.isAuthenticated();
    setIsAuthenticated(authenticated);
    onAuthChange(authenticated);
  }, [
    provider,
    emailService,
    onAuthChange,
    GMAIL_CLIENT_ID,
    GMAIL_API_KEY,
    OUTLOOK_CLIENT_ID,
  ]);

  const handleAuthenticate = async () => {
    setIsAuthenticating(true);
    setError(null);

    try {
      const success = await emailService.authenticate();
      setIsAuthenticated(success);
      onAuthChange(success);

      if (!success) {
        setError("Authentication failed. Please try again.");
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Authentication failed"
      );
      setIsAuthenticated(false);
      onAuthChange(false);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleDisconnect = () => {
    emailService.disconnect();
    setIsAuthenticated(false);
    onAuthChange(false);
    setError(null);
  };

  const getProviderInfo = () => {
    if (provider === "gmail") {
      return {
        name: "Gmail",
        color: "bg-red-500",
        Icon: Mail as ComponentType<{ className?: string }>,
      };
    } else {
      return {
        name: "Outlook",
        color: "bg-blue-500",
        Icon: Mail as ComponentType<{ className?: string }>,
      };
    }
  };

  const providerInfo = getProviderInfo();

  if (!GMAIL_CLIENT_ID && provider === "gmail") {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6">
        <div className="flex items-center">
          <AlertCircle className="h-6 w-6 text-yellow-600 dark:text-yellow-400 mr-3" />
          <div>
            <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">
              Gmail Configuration Required
            </h3>
            <p className="text-yellow-700 dark:text-yellow-300 text-sm mt-1">
              Please configure Gmail API credentials in your environment
              variables.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!OUTLOOK_CLIENT_ID && provider === "outlook") {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6">
        <div className="flex items-center">
          <AlertCircle className="h-6 w-6 text-yellow-600 dark:text-yellow-400 mr-3" />
          <div>
            <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">
              Outlook Configuration Required
            </h3>
            <p className="text-yellow-700 dark:text-yellow-300 text-sm mt-1">
              Please configure Microsoft Graph API credentials in your
              environment variables.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <div
            className={`w-10 h-10 ${providerInfo.color} rounded-lg flex items-center justify-center mr-3`}
          >
            <providerInfo.Icon className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              {providerInfo.name} Integration
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {isAuthenticated
                ? "Connected and ready to send"
                : "Connect to send emails"}
            </p>
          </div>
        </div>

        {isAuthenticated ? (
          <div className="flex items-center text-green-600 dark:text-green-400">
            <CheckCircle className="h-5 w-5 mr-2" />
            <span className="text-sm font-medium">Connected</span>
          </div>
        ) : (
          <div className="flex items-center text-gray-500 dark:text-gray-400">
            <Shield className="h-5 w-5 mr-2" />
            <span className="text-sm font-medium">Not Connected</span>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center">
            <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 mr-2" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        {!isAuthenticated ? (
          <button
            onClick={handleAuthenticate}
            disabled={isAuthenticating}
            className={`flex-1 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
              isAuthenticating
                ? "bg-gray-100 dark:bg-dark-700 text-gray-400 cursor-not-allowed"
                : `${providerInfo.color} hover:opacity-90 text-white shadow-lg hover:shadow-xl`
            }`}
          >
            {isAuthenticating ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400 mr-2"></div>
                Connecting...
              </div>
            ) : (
              <div className="flex items-center justify-center">
                <Mail className="h-4 w-4 mr-2" />
                Connect {providerInfo.name}
              </div>
            )}
          </button>
        ) : (
          <button
            onClick={handleDisconnect}
            className="flex-1 px-4 py-3 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors duration-300"
          >
            <div className="flex items-center justify-center">
              <LogOut className="h-4 w-4 mr-2" />
              Disconnect
            </div>
          </button>
        )}
      </div>

      <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
        <p>
          {provider === "gmail"
            ? "Requires Gmail API access and OAuth 2.0 authentication"
            : "Requires Microsoft Graph API access and Azure AD authentication"}
        </p>
      </div>
    </div>
  );
};

export default EmailAuthentication;
