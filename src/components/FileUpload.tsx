import React, { useCallback, useState } from "react";
import { Upload, FileText, AlertCircle, CheckCircle } from "lucide-react";
import * as XLSX from "xlsx";

interface Contact {
  id: number;
  name: string;
  email: string;
  title: string;
  company: string;
}

interface FileUploadProps {
  onContactsUploaded: (contacts: Contact[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onContactsUploaded }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [totalRows, setTotalRows] = useState(0);

  const processExcelFile = useCallback(
    async (file: File) => {
      setIsProcessing(true);
      setError(null);
      setProcessingProgress(0);
      setTotalRows(0);

      try {
        // Read the Excel file
        const arrayBuffer = await file.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: "array" });

        // Get the first worksheet
        const worksheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[worksheetName];

        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        if (jsonData.length < 2) {
          throw new Error(
            "Excel file appears to be empty or has no data rows."
          );
        }

        // Get headers (first row)
        const headers = jsonData[0] as string[];
        const dataRows = jsonData.slice(1) as string[][];

        setTotalRows(dataRows.length);
        setProcessingProgress(0);

        // Find column indices (case-insensitive)
        const findColumnIndex = (possibleNames: string[]) => {
          return headers.findIndex((header) =>
            possibleNames.some((name) =>
              header?.toLowerCase().includes(name.toLowerCase())
            )
          );
        };

        const nameIndex = findColumnIndex([
          "name",
          "full name",
          "contact name",
          "person",
        ]);
        const emailIndex = findColumnIndex([
          "email",
          "e-mail",
          "mail",
          "email address",
        ]);
        const titleIndex = findColumnIndex([
          "title",
          "position",
          "job title",
          "role",
          "designation",
        ]);
        const companyIndex = findColumnIndex([
          "company",
          "organization",
          "org",
          "employer",
          "firm",
        ]);

        if (
          nameIndex === -1 ||
          emailIndex === -1 ||
          titleIndex === -1 ||
          companyIndex === -1
        ) {
          throw new Error(
            `Missing required columns. Found columns: ${headers.join(", ")}. ` +
              `Required: Name, Email, Title, Company (or similar variations).`
          );
        }

        // Process all rows
        const contacts: Contact[] = [];
        let processedCount = 0;

        for (let i = 0; i < dataRows.length; i++) {
          const row = dataRows[i];

          // Skip empty rows
          if (
            !row ||
            row.every((cell) => !cell || cell.toString().trim() === "")
          ) {
            continue;
          }

          const name = row[nameIndex]?.toString().trim() || "";
          const email = row[emailIndex]?.toString().trim() || "";
          const title = row[titleIndex]?.toString().trim() || "";
          const company = row[companyIndex]?.toString().trim() || "";

          // Skip rows with missing essential data
          if (!name || !email || !title || !company) {
            continue;
          }

          // Basic email validation
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(email)) {
            continue;
          }

          contacts.push({
            id: processedCount + 1,
            name,
            email,
            title,
            company,
          });

          processedCount++;

          // Update progress for large files
          if (i % 50 === 0) {
            setProcessingProgress(Math.round((i / dataRows.length) * 100));
            await new Promise((resolve) => setTimeout(resolve, 5)); // Small delay to prevent UI blocking
          }
        }

        if (contacts.length === 0) {
          throw new Error(
            "No valid contacts found in the Excel file. Please check the data format."
          );
        }

        onContactsUploaded(contacts);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to process the Excel file. Please ensure it contains the required columns: Name, Email, Title, Company."
        );
      } finally {
        setIsProcessing(false);
      }
    },
    [onContactsUploaded]
  );

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const files = Array.from(e.dataTransfer.files);
      const excelFile = files.find(
        (file) =>
          file.type ===
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
          file.type === "application/vnd.ms-excel" ||
          file.name.endsWith(".xlsx") ||
          file.name.endsWith(".xls")
      );

      if (excelFile) {
        setUploadedFile(excelFile);
        processExcelFile(excelFile);
      } else {
        setError("Please upload a valid Excel file (.xlsx or .xls)");
      }
    },
    [processExcelFile]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        setUploadedFile(file);
        processExcelFile(file);
      }
    },
    [processExcelFile]
  );

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-gray-100 mb-4">
          Upload Your HR Contacts
        </h2>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
          Upload your Excel file containing HR contacts. Make sure it includes
          columns for Name, Email, Title, and Company.
        </p>
      </div>

      <div
        className={`relative border-2 border-dashed rounded-3xl p-12 text-center transition-all duration-300 ${
          isDragOver
            ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20 scale-105"
            : isProcessing
            ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20"
            : error
            ? "border-red-500 bg-red-50 dark:bg-red-900/20"
            : "border-gray-300 dark:border-dark-600 hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/10"
        }`}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          disabled={isProcessing}
        />

        <div className="space-y-4">
          {isProcessing ? (
            <>
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-yellow-600 mx-auto"></div>
              <h3 className="text-xl font-semibold text-yellow-700 dark:text-yellow-400">
                Processing your file...
              </h3>
              <p className="text-yellow-600 dark:text-yellow-300">
                Extracting and validating contact information
              </p>
              {totalRows > 0 && (
                <div className="mt-4 max-w-md mx-auto">
                  <div className="flex justify-between text-sm text-yellow-600 dark:text-yellow-400 mb-2">
                    <span>Progress: {processingProgress}%</span>
                    <span>Processing {totalRows} rows</span>
                  </div>
                  <div className="w-full bg-yellow-200 dark:bg-yellow-800 rounded-full h-2">
                    <div
                      className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${processingProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}
              <p className="text-sm text-yellow-500 dark:text-yellow-400 mt-3">
                This may take a moment for large files (1000+ contacts)
              </p>
            </>
          ) : error ? (
            <>
              <AlertCircle className="h-16 w-16 text-red-500 mx-auto" />
              <h3 className="text-xl font-semibold text-red-700 dark:text-red-400">
                Upload Error
              </h3>
              <p className="text-red-600 dark:text-red-300">{error}</p>
              <button
                onClick={() => setError(null)}
                className="mt-4 px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-all duration-300 font-medium"
              >
                Try Again
              </button>
            </>
          ) : uploadedFile ? (
            <>
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
              <h3 className="text-xl font-semibold text-green-700 dark:text-green-400">
                File Uploaded Successfully
              </h3>
              <p className="text-green-600 dark:text-green-300">
                Contacts have been extracted and validated
              </p>
            </>
          ) : (
            <>
              <Upload className="h-16 w-16 text-gray-400 mx-auto" />
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">
                Drop your Excel file here
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                or click to browse and select a file
              </p>
            </>
          )}
        </div>

        {!isProcessing && !uploadedFile && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center">
              <FileText className="h-5 w-5 mr-2 text-primary-500" />
              <span>Excel files (.xlsx, .xls)</span>
            </div>
            <div className="flex items-center">
              <CheckCircle className="h-5 w-5 mr-2 text-green-500" />
              <span>Automatic validation</span>
            </div>
            <div className="flex items-center">
              <Upload className="h-5 w-5 mr-2 text-purple-500" />
              <span>Drag & drop support</span>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-2xl p-6">
        <h4 className="font-semibold text-primary-900 dark:text-primary-100 mb-4">
          Required Excel Columns:
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="bg-white dark:bg-dark-800 p-4 rounded-xl border border-gray-200 dark:border-dark-600 hover:shadow-md transition-shadow duration-300">
            <span className="font-medium text-gray-900 dark:text-gray-100">
              Name
            </span>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              HR person's full name
            </p>
          </div>
          <div className="bg-white dark:bg-dark-800 p-4 rounded-xl border border-gray-200 dark:border-dark-600 hover:shadow-md transition-shadow duration-300">
            <span className="font-medium text-gray-900 dark:text-gray-100">
              Email
            </span>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Valid email address
            </p>
          </div>
          <div className="bg-white dark:bg-dark-800 p-4 rounded-xl border border-gray-200 dark:border-dark-600 hover:shadow-md transition-shadow duration-300">
            <span className="font-medium text-gray-900 dark:text-gray-100">
              Title
            </span>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Job title/position
            </p>
          </div>
          <div className="bg-white dark:bg-dark-800 p-4 rounded-xl border border-gray-200 dark:border-dark-600 hover:shadow-md transition-shadow duration-300">
            <span className="font-medium text-gray-900 dark:text-gray-100">
              Company
            </span>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Company name
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
