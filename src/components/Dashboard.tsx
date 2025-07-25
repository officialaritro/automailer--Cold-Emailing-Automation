import React, { useState, useEffect } from 'react';
import { BarChart3, Mail, CheckCircle, XCircle, Clock, Download, RefreshCw } from 'lucide-react';

interface Contact {
  id: number;
  name: string;
  email: string;
  title: string;
  company: string;
}

interface DashboardProps {
  contacts: Contact[];
}

interface EmailStatus {
  contactId: number;
  status: 'pending' | 'sent' | 'failed' | 'opened' | 'replied';
  sentAt?: Date;
  error?: string;
}

const Dashboard: React.FC<DashboardProps> = ({ contacts }) => {
  const [emailStatuses, setEmailStatuses] = useState<EmailStatus[]>([]);
  const [currentlySending, setCurrentlySending] = useState<number | null>(null);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    // Initialize email statuses
    const initialStatuses: EmailStatus[] = contacts.map(contact => ({
      contactId: contact.id,
      status: 'pending'
    }));
    setEmailStatuses(initialStatuses);

    // Simulate sending emails
    const sendEmails = async () => {
      for (let i = 0; i < contacts.length; i++) {
        const contact = contacts[i];
        setCurrentlySending(contact.id);

        // Simulate sending delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Simulate success/failure (90% success rate)
        const isSuccess = Math.random() > 0.1;
        
        setEmailStatuses(prev => prev.map(status => 
          status.contactId === contact.id 
            ? {
                ...status,
                status: isSuccess ? 'sent' : 'failed',
                sentAt: isSuccess ? new Date() : undefined,
                error: isSuccess ? undefined : 'SMTP connection failed'
              }
            : status
        ));

        // Simulate some emails being opened (for demonstration)
        if (isSuccess && Math.random() > 0.7) {
          setTimeout(() => {
            setEmailStatuses(prev => prev.map(status => 
              status.contactId === contact.id 
                ? { ...status, status: 'opened' }
                : status
            ));
          }, Math.random() * 5000 + 2000);
        }
      }

      setCurrentlySending(null);
      setIsComplete(true);
    };

    sendEmails();
  }, [contacts]);

  const stats = {
    total: contacts.length,
    sent: emailStatuses.filter(s => s.status === 'sent' || s.status === 'opened' || s.status === 'replied').length,
    failed: emailStatuses.filter(s => s.status === 'failed').length,
    opened: emailStatuses.filter(s => s.status === 'opened' || s.status === 'replied').length,
    replied: emailStatuses.filter(s => s.status === 'replied').length,
    pending: emailStatuses.filter(s => s.status === 'pending').length
  };

  const getStatusIcon = (status: EmailStatus['status']) => {
    switch (status) {
      case 'sent':
      case 'opened':
      case 'replied':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: EmailStatus['status']) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      sent: 'bg-blue-100 text-blue-800',
      failed: 'bg-red-100 text-red-800',
      opened: 'bg-green-100 text-green-800',
      replied: 'bg-purple-100 text-purple-800'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badges[status]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const exportResults = () => {
    const csvContent = [
      ['Name', 'Company', 'Email', 'Status', 'Sent At', 'Error'],
      ...contacts.map(contact => {
        const status = emailStatuses.find(s => s.contactId === contact.id);
        return [
          contact.name,
          contact.company,
          contact.email,
          status?.status || 'pending',
          status?.sentAt?.toLocaleString() || '',
          status?.error || ''
        ];
      })
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'email-campaign-results.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Campaign Dashboard</h2>
        <p className="text-gray-600">
          Monitor your email campaign progress and results in real-time.
        </p>
      </div>

      {/* Progress Summary */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center">
            <Mail className="h-8 w-8 mr-3" />
            <div>
              <p className="text-blue-100">Total Emails</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 mr-3" />
            <div>
              <p className="text-green-100">Sent</p>
              <p className="text-2xl font-bold">{stats.sent}</p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center">
            <BarChart3 className="h-8 w-8 mr-3" />
            <div>
              <p className="text-purple-100">Opened</p>
              <p className="text-2xl font-bold">{stats.opened}</p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-6 text-white">
          <div className="flex items-center">
            <XCircle className="h-8 w-8 mr-3" />
            <div>
              <p className="text-red-100">Failed</p>
              <p className="text-2xl font-bold">{stats.failed}</p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-xl p-6 text-white">
          <div className="flex items-center">
            <Clock className="h-8 w-8 mr-3" />
            <div>
              <p className="text-yellow-100">Pending</p>
              <p className="text-2xl font-bold">{stats.pending}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Campaign Progress</h3>
          <div className="flex items-center space-x-4">
            {!isComplete && (
              <div className="flex items-center text-blue-600">
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                <span className="text-sm font-medium">Sending emails...</span>
              </div>
            )}
            <button
              onClick={exportResults}
              className="flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm font-medium"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Results
            </button>
          </div>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-blue-600 to-green-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${((stats.sent + stats.failed) / stats.total) * 100}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-sm text-gray-600 mt-2">
          <span>Progress: {stats.sent + stats.failed} of {stats.total} emails processed</span>
          <span>{Math.round(((stats.sent + stats.failed) / stats.total) * 100)}% complete</span>
        </div>
      </div>

      {/* Detailed Results */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Email Results</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sent At
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {contacts.map((contact) => {
                const status = emailStatuses.find(s => s.contactId === contact.id);
                const isCurrentlySending = currentlySending === contact.id;
                
                return (
                  <tr key={contact.id} className={isCurrentlySending ? 'bg-blue-50' : 'hover:bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(status?.status || 'pending')}
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{contact.name}</div>
                          <div className="text-sm text-gray-500">{contact.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {contact.company}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {isCurrentlySending ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                          Sending...
                        </span>
                      ) : (
                        getStatusBadge(status?.status || 'pending')
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {status?.sentAt?.toLocaleString() || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {status?.error || '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isComplete && (
        <div className="text-center mt-8">
          <div className="bg-green-50 border border-green-200 rounded-xl p-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-green-900 mb-2">Campaign Complete!</h3>
            <p className="text-green-700 mb-4">
              Your email campaign has been successfully sent to {stats.sent} out of {stats.total} contacts.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="bg-white p-4 rounded-lg">
                <p className="font-medium text-gray-900">Success Rate</p>
                <p className="text-2xl font-bold text-green-600">
                  {Math.round((stats.sent / stats.total) * 100)}%
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <p className="font-medium text-gray-900">Open Rate</p>
                <p className="text-2xl font-bold text-purple-600">
                  {stats.sent > 0 ? Math.round((stats.opened / stats.sent) * 100) : 0}%
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg">
                <p className="font-medium text-gray-900">Response Rate</p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.sent > 0 ? Math.round((stats.replied / stats.sent) * 100) : 0}%
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;