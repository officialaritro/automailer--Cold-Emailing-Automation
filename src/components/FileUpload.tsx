import React, { useCallback, useState, useRef } from "react";
import { UploadCloud, FileSpreadsheet, FileText, Table, AlertCircle, Check, Loader2 } from "lucide-react";
import { Contact } from "../types/Contact";
import { parseFile, getAllAcceptedExtensions } from "../services/fileParser";
import { cn } from "../lib/utils";

const FORMATS = [
  { label: "Excel", ext: ".xlsx, .xls", icon: Table },
  { label: "CSV", ext: ".csv", icon: FileText },
  { label: "PDF", ext: ".pdf", icon: FileSpreadsheet },
];

interface FileUploadProps {
  onContactsUploaded: (contacts: Contact[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onContactsUploaded }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [contactCount, setContactCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    async (file: File) => {
      setIsProcessing(true);
      setError(null);
      setProgress(0);
      setContactCount(0);

      try {
        const result = await parseFile(file, (p) => setProgress(p));

        if (result.errors.length > 0) {
          setError(result.errors.join(" "));
          return;
        }

        if (result.contacts.length === 0) {
          setError("No valid contacts found. Ensure the file contains Name, Email, Title, and Company data.");
          return;
        }

        setUploadedFile(file);
        setContactCount(result.contacts.length);
        onContactsUploaded(result.contacts);
      } catch {
        setError("Failed to process the file. Please check the format and try again.");
      } finally {
        setIsProcessing(false);
      }
    },
    [onContactsUploaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const file = e.dataTransfer.files[0];
      if (!file) return;

      const ext = "." + file.name.split(".").pop()?.toLowerCase();
      const accepted = getAllAcceptedExtensions();

      if (accepted.includes(ext) || file.type.startsWith("text/") || file.type === "application/pdf") {
        processFile(file);
      } else {
        setError(`Unsupported format. Accepted: ${accepted.join(", ")}`);
      }
    },
    [processFile]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const acceptExtensions = getAllAcceptedExtensions().join(",");

  if (uploadedFile && !isProcessing) {
    return (
      <div className="mx-auto max-w-xl">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Contacts Imported</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {contactCount} contacts extracted from {uploadedFile.name}
          </p>
        </div>

        <div className="surface-raised p-8 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-success/10">
            <Check className="size-6 text-success" />
          </div>
          <h3 className="text-lg font-medium text-foreground">Ready to review</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Your contacts have been validated and are ready for the next step.
          </p>
          <div className="mt-6 flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <FileSpreadsheet className="size-3.5" />
              {uploadedFile.name}
            </span>
            <span className="text-border">|</span>
            <span>{(uploadedFile.size / 1024).toFixed(1)} KB</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Import Contacts</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Upload a file with your contact list. We&apos;ll extract and validate the data automatically.
        </p>
      </div>

      <div
        className={cn(
          "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-all duration-200",
          isDragOver
            ? "border-primary bg-primary/5"
            : error
            ? "border-destructive/50 bg-destructive/5"
            : "border-border hover:border-primary/50 hover:bg-accent/50",
          isProcessing && "pointer-events-none opacity-70"
        )}
        onDragEnter={(e) => { e.preventDefault(); setIsDragOver(true); }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragOver(false); }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept={acceptExtensions}
          onChange={handleFileInput}
          className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
          disabled={isProcessing}
        />

        {isProcessing ? (
          <div className="text-center">
            <Loader2 className="mx-auto mb-4 size-8 animate-spin text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">Processing file...</p>
            <p className="mt-1 text-xs text-muted-foreground">Extracting contact data</p>
            <div className="mt-4 w-48">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        ) : error ? (
          <div className="text-center">
            <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-destructive/10">
              <AlertCircle className="size-5 text-destructive" />
            </div>
            <p className="text-sm font-medium text-destructive">{error}</p>
            <button
              onClick={() => setError(null)}
              className="mt-4 btn-secondary btn-sm"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-xl bg-muted">
              <UploadCloud className="size-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">
              Drop your file here, or{" "}
              <span className="text-primary underline underline-offset-2">browse</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Excel, CSV, or PDF up to 10MB
            </p>
          </div>
        )}
      </div>

      {/* Supported formats */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {FORMATS.map((fmt) => (
          <div
            key={fmt.label}
            className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground"
          >
            <fmt.icon className="size-3.5" />
            <span className="font-medium">{fmt.label}</span>
            <span className="text-muted-foreground/60">{fmt.ext}</span>
          </div>
        ))}
      </div>

      {/* Required fields */}
      <div className="mt-8 surface-raised p-5">
        <h4 className="text-sm font-medium text-foreground mb-3">Required columns</h4>
        <div className="grid grid-cols-2 gap-3">
          {["Name", "Email", "Title", "Company"].map((field) => (
            <div key={field} className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="size-1.5 rounded-full bg-primary/40" />
              {field}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
