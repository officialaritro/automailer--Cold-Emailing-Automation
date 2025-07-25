import React, { useState, useMemo } from "react";
import {
  Users,
  Mail,
  Building,
  Eye,
  CheckCircle,
  AlertCircle,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface Contact {
  id: number;
  name: string;
  email: string;
  title: string;
  company: string;
}

interface ContactListProps {
  contacts: Contact[];
  onNext: () => void;
  onPreview: (contact: Contact) => void;
}

const ContactList: React.FC<ContactListProps> = ({
  contacts,
  onNext,
  onPreview,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedContacts, setSelectedContacts] = useState<Set<number>>(
    new Set(contacts.map((c) => c.id))
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [contactsPerPage, setContactsPerPage] = useState(50);

  const filteredContacts = useMemo(() => {
    return contacts.filter(
      (contact) =>
        contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [contacts, searchTerm]);

  const paginationData = useMemo(() => {
    const totalPages = Math.ceil(filteredContacts.length / contactsPerPage);
    const startIndex = (currentPage - 1) * contactsPerPage;
    const endIndex = startIndex + contactsPerPage;
    const currentContacts = filteredContacts.slice(startIndex, endIndex);

    return {
      totalPages,
      currentContacts,
      startIndex,
      endIndex: Math.min(endIndex, filteredContacts.length),
      totalContacts: filteredContacts.length,
    };
  }, [filteredContacts, currentPage, contactsPerPage]);

  const toggleContactSelection = (contactId: number) => {
    const newSelected = new Set(selectedContacts);
    if (newSelected.has(contactId)) {
      newSelected.delete(contactId);
    } else {
      newSelected.add(contactId);
    }
    setSelectedContacts(newSelected);
  };

  const toggleSelectAll = () => {
    if (selectedContacts.size === contacts.length) {
      setSelectedContacts(new Set());
    } else {
      setSelectedContacts(new Set(contacts.map((c) => c.id)));
    }
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const getValidationStatus = (contact: Contact) => {
    const hasAllFields =
      contact.name && contact.email && contact.title && contact.company;
    const hasValidEmail = validateEmail(contact.email);
    return hasAllFields && hasValidEmail;
  };

  const validContacts = contacts.filter(getValidationStatus);
  const invalidContacts = contacts.filter(
    (contact) => !getValidationStatus(contact)
  );

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-gray-100 mb-4">
          Review Your Contacts
        </h2>
        <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
          Verify the extracted contact information and select who should receive
          your campaign.
        </p>
      </div>

      {/* Search Results Info */}
      {searchTerm && (
        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
          <p className="text-blue-800 dark:text-blue-200">
            Found {paginationData.totalContacts} contact
            {paginationData.totalContacts !== 1 ? "s" : ""} matching "
            {searchTerm}"
            {paginationData.totalPages > 1 && (
              <span className="ml-2 text-sm">
                (Page {currentPage} of {paginationData.totalPages})
              </span>
            )}
          </p>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center">
            <Users className="h-8 w-8 mr-3" />
            <div>
              <p className="text-blue-100">
                {searchTerm ? "Filtered" : "Total"} Contacts
              </p>
              <p className="text-2xl font-bold">
                {searchTerm ? paginationData.totalContacts : contacts.length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 mr-3" />
            <div>
              <p className="text-green-100">Valid Contacts</p>
              <p className="text-2xl font-bold">
                {searchTerm
                  ? filteredContacts.filter(getValidationStatus).length
                  : validContacts.length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-6 text-white">
          <div className="flex items-center">
            <AlertCircle className="h-8 w-8 mr-3" />
            <div>
              <p className="text-red-100">Invalid Contacts</p>
              <p className="text-2xl font-bold">
                {searchTerm
                  ? filteredContacts.filter(
                      (contact) => !getValidationStatus(contact)
                    ).length
                  : invalidContacts.length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center">
            <Mail className="h-8 w-8 mr-3" />
            <div>
              <p className="text-purple-100">Selected</p>
              <p className="text-2xl font-bold">{selectedContacts.size}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Controls */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Search contacts by name, company, or email..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset to first page when searching
            }}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-800 text-gray-900 dark:text-gray-100"
          />
        </div>

        <div className="flex gap-3">
          <select
            value={contactsPerPage}
            onChange={(e) => {
              setContactsPerPage(Number(e.target.value));
              setCurrentPage(1); // Reset to first page when changing page size
            }}
            className="px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-800 text-gray-900 dark:text-gray-100"
          >
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
            <option value={100}>100 per page</option>
            <option value={200}>200 per page</option>
          </select>

          <button
            onClick={toggleSelectAll}
            className="px-6 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-dark-700 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 rounded-xl transition-colors font-medium"
          >
            {selectedContacts.size === contacts.length
              ? "Deselect All"
              : "Select All"}
          </button>
        </div>
      </div>

      {/* Contact List */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-8">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Select
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {paginationData.currentContacts.map((contact) => {
                const isValid = getValidationStatus(contact);
                const isSelected = selectedContacts.has(contact.id);

                return (
                  <tr
                    key={contact.id}
                    className={`hover:bg-gray-50 ${
                      !isValid ? "bg-red-50" : ""
                    }`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleContactSelection(contact.id)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        disabled={!isValid}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {contact.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {contact.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Building className="h-4 w-4 text-gray-400 mr-2" />
                        <span className="text-sm text-gray-900">
                          {contact.company}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {contact.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {isValid ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Valid
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Invalid
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => onPreview(contact)}
                        className="text-blue-600 hover:text-blue-900 flex items-center"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Preview
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {paginationData.totalPages > 1 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
            <div className="flex items-center text-sm text-gray-700 dark:text-gray-300">
              <span>
                Showing {paginationData.startIndex + 1} to{" "}
                {paginationData.endIndex} of {paginationData.totalContacts}{" "}
                contacts
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentPage === 1
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-gray-700 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-dark-700"
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <div className="flex items-center space-x-1">
                {Array.from(
                  { length: Math.min(5, paginationData.totalPages) },
                  (_, i) => {
                    let pageNum;
                    if (paginationData.totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= paginationData.totalPages - 2) {
                      pageNum = paginationData.totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === pageNum
                            ? "bg-primary-600 text-white"
                            : "text-gray-700 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-dark-700"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                )}
              </div>

              <button
                onClick={() =>
                  setCurrentPage((prev) =>
                    Math.min(prev + 1, paginationData.totalPages)
                  )
                }
                disabled={currentPage === paginationData.totalPages}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentPage === paginationData.totalPages
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-gray-700 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-dark-700"
                }`}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Validation Issues */}
      {invalidContacts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8">
          <h3 className="text-lg font-semibold text-red-900 mb-4">
            Validation Issues Found
          </h3>
          <div className="space-y-2">
            {invalidContacts.map((contact) => (
              <div key={contact.id} className="text-sm text-red-700">
                <strong>{contact.name}</strong> -
                {!contact.name && " Missing name,"}
                {!contact.email && " Missing email,"}
                {!validateEmail(contact.email) &&
                  contact.email &&
                  " Invalid email format,"}
                {!contact.title && " Missing title,"}
                {!contact.company && " Missing company"}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Continue Button */}
      <div className="flex justify-center">
        <button
          onClick={onNext}
          disabled={selectedContacts.size === 0}
          className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 ${
            selectedContacts.size > 0
              ? "bg-gradient-to-r from-blue-600 to-green-600 text-white hover:from-blue-700 hover:to-green-700 shadow-lg hover:shadow-xl transform hover:scale-105"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          Continue with {selectedContacts.size} Contact
          {selectedContacts.size !== 1 ? "s" : ""}
        </button>
      </div>
    </div>
  );
};

export default ContactList;
