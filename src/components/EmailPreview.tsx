import React, { useState } from "react";
import { Mail, X, ChevronLeft, ChevronRight, Send } from "lucide-react";

interface Contact {
  id: number;
  name: string;
  email: string;
  title: string;
  company: string;
}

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
  const [currentContactIndex, setCurrentContactIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"preview" | "code">("preview");

  const currentContact = contacts[currentContactIndex];
  const personalizedSubject = personalizeEmail(subject, currentContact);
  const personalizedTemplate = personalizeEmail(template, currentContact);

  const nextContact = () => {
    setCurrentContactIndex((prev) => (prev + 1) % contacts.length);
  };

  const prevContact = () => {
    setCurrentContactIndex(
      (prev) => (prev - 1 + contacts.length) % contacts.length
    );
  };

  const content = (
    <div
      className={`max-w-6xl mx-auto ${
        isModal ? "max-h-[80vh] overflow-y-auto" : ""
      }`}
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Preview Your Emails
        </h2>
        <p className="text-gray-600">
          See how your personalized emails will look for each contact before
          sending.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Email Preview */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-lg">
            {/* Email Header */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Mail className="h-5 w-5 text-gray-500 mr-2" />
                  <span className="font-medium text-gray-900">
                    Email Preview
                  </span>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setViewMode("preview")}
                    className={`px-3 py-1 rounded-md text-sm font-medium ${
                      viewMode === "preview"
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Preview
                  </button>
                  <button
                    onClick={() => setViewMode("code")}
                    className={`px-3 py-1 rounded-md text-sm font-medium ${
                      viewMode === "code"
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Code
                  </button>
                </div>
              </div>
            </div>

            {/* Email Content */}
            <div className="p-6">
              {viewMode === "preview" ? (
                <div className="space-y-4">
                  {/* Email Headers */}
                  <div className="border-b border-gray-200 pb-4">
                    <div className="grid grid-cols-1 gap-2 text-sm">
                      <div className="flex">
                        <span className="w-16 text-gray-500 font-medium">
                          To:
                        </span>
                        <span className="text-gray-900">
                          {currentContact.email}
                        </span>
                      </div>
                      <div className="flex">
                        <span className="w-16 text-gray-500 font-medium">
                          Subject:
                        </span>
                        <span className="text-gray-900 font-medium">
                          {personalizedSubject}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Email Body */}
                  <div className="prose max-w-none">
                    <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                      {personalizedTemplate}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Subject
                    </label>
                    <code className="block w-full p-3 bg-gray-100 rounded-lg text-sm font-mono text-gray-800">
                      {personalizedSubject}
                    </code>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Template
                    </label>
                    <pre className="block w-full p-3 bg-gray-100 rounded-lg text-sm font-mono text-gray-800 whitespace-pre-wrap overflow-x-auto">
                      {personalizedTemplate}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contact Navigation */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="font-medium text-gray-900 mb-4">Current Contact</h3>
            <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-4 mb-4">
              <div className="text-sm space-y-2">
                <div>
                  <span className="font-medium text-gray-700">Name:</span>
                  <span className="ml-2 text-gray-900">
                    {currentContact.name}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Company:</span>
                  <span className="ml-2 text-gray-900">
                    {currentContact.company}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Title:</span>
                  <span className="ml-2 text-gray-900">
                    {currentContact.title}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Email:</span>
                  <span className="ml-2 text-gray-900">
                    {currentContact.email}
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation Controls */}
            <div className="flex items-center justify-between">
              <button
                onClick={prevContact}
                disabled={contacts.length <= 1}
                className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                Previous
              </button>

              <span className="text-sm text-gray-500">
                {currentContactIndex + 1} of {contacts.length}
              </span>

              <button
                onClick={nextContact}
                disabled={contacts.length <= 1}
                className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </button>
            </div>
          </div>

          {/* Personalization Summary */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="font-medium text-gray-900 mb-4">
              Personalization Applied
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Variables replaced:</span>
                <span className="font-medium text-green-600">4/4</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                    {"{name}"}
                  </code>
                  <span className="text-gray-600">✓</span>
                </div>
                <div className="flex justify-between">
                  <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                    {"{company}"}
                  </code>
                  <span className="text-gray-600">✓</span>
                </div>
                <div className="flex justify-between">
                  <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                    {"{title}"}
                  </code>
                  <span className="text-gray-600">✓</span>
                </div>
                <div className="flex justify-between">
                  <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                    {"{email}"}
                  </code>
                  <span className="text-gray-600">✓</span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          {!isModal && onNext && (
            <button
              onClick={onNext}
              className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-xl hover:from-blue-700 hover:to-green-700 transition-all duration-300 font-medium flex items-center justify-center shadow-lg hover:shadow-xl"
            >
              <Send className="h-4 w-4 mr-2" />
              Configure Campaign
            </button>
          )}
        </div>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">
                Email Preview
              </h3>
              {onClose && (
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              )}
            </div>
          </div>
          <div className="p-6">{content}</div>
        </div>
      </div>
    );
  }

  return content;
};

export default EmailPreview;
