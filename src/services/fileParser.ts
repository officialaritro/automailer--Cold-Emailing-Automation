import * as XLSX from "xlsx";
import Papa from "papaparse";
import { Contact } from "../types/Contact";

export interface ParseResult {
  contacts: Contact[];
  errors: string[];
  warnings: string[];
}

export interface FileParser {
  parse(file: File, onProgress?: (progress: number) => void): Promise<ParseResult>;
  getAcceptedExtensions(): string[];
  getAcceptedMimeTypes(): string[];
  getLabel(): string;
}

function findColumnIndex(headers: string[], possibleNames: string[]): number {
  return headers.findIndex((header) =>
    possibleNames.some((name) => header?.toLowerCase().includes(name.toLowerCase()))
  );
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function buildContacts(
  rows: unknown[][],
  nameIdx: number,
  emailIdx: number,
  titleIdx: number,
  companyIdx: number,
  startId: number = 1,
  onProgress?: (progress: number) => void
): Contact[] {
  const contacts: Contact[] = [];
  let processedCount = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];

    if (!row || row.every((cell) => !cell || cell.toString().trim() === "")) {
      continue;
    }

    const name = row[nameIdx]?.toString().trim() || "";
    const email = row[emailIdx]?.toString().trim() || "";
    const title = row[titleIdx]?.toString().trim() || "";
    const company = row[companyIdx]?.toString().trim() || "";

    if (!name || !email || !title || !company) {
      continue;
    }

    if (!validateEmail(email)) {
      continue;
    }

    contacts.push({ id: startId + processedCount, name, email, title, company });
    processedCount++;

    if (i % 50 === 0 && onProgress) {
      onProgress(Math.round((i / rows.length) * 100));
    }
  }

  return contacts;
}

function extractContactsFromTabular(
  lines: string[]
): { nameIdx: number; emailIdx: number; titleIdx: number; companyIdx: number } | null {
  const headers = lines[0]?.split(/[,;\t|]/).map((h) => h.trim()) || [];
  if (headers.length < 4) return null;

  const nameIdx = findColumnIndex(headers, ["name", "full name", "contact name", "person"]);
  const emailIdx = findColumnIndex(headers, ["email", "e-mail", "mail", "email address"]);
  const titleIdx = findColumnIndex(headers, ["title", "position", "job title", "role", "designation"]);
  const companyIdx = findColumnIndex(headers, ["company", "organization", "org", "employer", "firm"]);

  if (nameIdx === -1 || emailIdx === -1 || titleIdx === -1 || companyIdx === -1) {
    return null;
  }

  return { nameIdx, emailIdx, titleIdx, companyIdx };
}

export class ExcelParser implements FileParser {
  getAcceptedExtensions(): string[] {
    return [".xlsx", ".xls"];
  }

  getAcceptedMimeTypes(): string[] {
    return [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];
  }

  getLabel(): string {
    return "Excel";
  }

  async parse(file: File, onProgress?: (progress: number) => void): Promise<ParseResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: "array" });

      const worksheetName = workbook.SheetNames[0];
      if (!worksheetName) {
        return { contacts: [], errors: ["Excel file appears to have no sheets."], warnings: [] };
      }

      const worksheet = workbook.Sheets[worksheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as unknown[][];

      if (jsonData.length < 2) {
        return { contacts: [], errors: ["Excel file appears to be empty or has no data rows."], warnings: [] };
      }

      const headers = jsonData[0].map((h) => (h ? h.toString() : ""));
      const dataRows = jsonData.slice(1) as unknown[][];

      const nameIdx = findColumnIndex(headers, ["name", "full name", "contact name", "person"]);
      const emailIdx = findColumnIndex(headers, ["email", "e-mail", "mail", "email address"]);
      const titleIdx = findColumnIndex(headers, ["title", "position", "job title", "role", "designation"]);
      const companyIdx = findColumnIndex(headers, ["company", "organization", "org", "employer", "firm"]);

      if (nameIdx === -1 || emailIdx === -1 || titleIdx === -1 || companyIdx === -1) {
        const found = headers.filter((h) => h).join(", ") || "(none)";
        return {
          contacts: [],
          errors: [
            `Missing required columns. Found: ${found}. Required: Name, Email, Title, Company.`,
          ],
          warnings: [],
        };
      }

      const contacts = buildContacts(dataRows, nameIdx, emailIdx, titleIdx, companyIdx, 1, onProgress);

      if (contacts.length === 0) {
        return { contacts: [], errors: ["No valid contacts found. Ensure all 4 columns have data."], warnings: [] };
      }

      return { contacts, errors, warnings };
    } catch (err) {
      return {
        contacts: [],
        errors: [err instanceof Error ? err.message : "Failed to parse Excel file."],
        warnings: [],
      };
    }
  }
}

export class CSVParser implements FileParser {
  getAcceptedExtensions(): string[] {
    return [".csv"];
  }

  getAcceptedMimeTypes(): string[] {
    return ["text/csv", "application/csv", "text/plain"];
  }

  getLabel(): string {
    return "CSV";
  }

  async parse(file: File, onProgress?: (progress: number) => void): Promise<ParseResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    return new Promise((resolve) => {
      Papa.parse(file, {
        header: false,
        skipEmptyLines: true,
        encoding: "UTF-8",
        complete: (results) => {
          if (results.errors.length > 0 && results.data.length === 0) {
            resolve({
              contacts: [],
              errors: ["Failed to parse CSV file. Check encoding and format."],
              warnings: [],
            });
            return;
          }

          const data = results.data as unknown[][];

          if (data.length < 2) {
            resolve({
              contacts: [],
              errors: ["CSV file appears to be empty or has no data rows."],
              warnings: [],
            });
            return;
          }

          const headers = data[0].map((h) => (h ? h.toString() : ""));
          const dataRows = data.slice(1) as unknown[][];

          const nameIdx = findColumnIndex(headers, ["name", "full name", "contact name", "person"]);
          const emailIdx = findColumnIndex(headers, ["email", "e-mail", "mail", "email address"]);
          const titleIdx = findColumnIndex(headers, ["title", "position", "job title", "role", "designation"]);
          const companyIdx = findColumnIndex(headers, ["company", "organization", "org", "employer", "firm"]);

          if (nameIdx === -1 || emailIdx === -1 || titleIdx === -1 || companyIdx === -1) {
            const found = headers.filter((h) => h).join(", ") || "(none)";
            resolve({
              contacts: [],
              errors: [
                `Missing required columns. Found: ${found}. Required: Name, Email, Title, Company.`,
              ],
              warnings: [],
            });
            return;
          }

          const contacts = buildContacts(dataRows, nameIdx, emailIdx, titleIdx, companyIdx, 1, onProgress);

          if (contacts.length === 0) {
            resolve({
              contacts: [],
              errors: ["No valid contacts found. Ensure all 4 columns have data."],
              warnings: [],
            });
            return;
          }

          if (results.errors.length > 0) {
            warnings.push(`${results.errors.length} parsing warning(s) encountered.`);
          }

          resolve({ contacts, errors, warnings });
        },
        error: (err) => {
          resolve({
            contacts: [],
            errors: [err.message || "Failed to parse CSV file."],
            warnings: [],
          });
        },
      });
    });
  }
}

export class PDFParser implements FileParser {
  getAcceptedExtensions(): string[] {
    return [".pdf"];
  }

  getAcceptedMimeTypes(): string[] {
    return ["application/pdf"];
  }

  getLabel(): string {
    return "PDF";
  }

  async parse(file: File, onProgress?: (progress: number) => void): Promise<ParseResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist");

      GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await getDocument({ data: arrayBuffer }).promise;

      const allLines: string[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const strings = textContent.items
          .filter((item): item is { str: string } => "str" in item)
          .map((item) => item.str);

        allLines.push(...strings);

        if (onProgress) {
          onProgress(Math.round((i / pdf.numPages) * 100));
        }
      }

      const nonEmptyLines = allLines.filter((l) => l.trim() !== "");

      if (nonEmptyLines.length < 2) {
        return {
          contacts: [],
          errors: ["PDF contains insufficient text data to extract contacts."],
          warnings: [],
        };
      }

      const tabularResult = extractContactsFromTabular(nonEmptyLines);

      if (tabularResult) {
        const rows = nonEmptyLines.map((line) => line.split(/[,;\t|]/).map((c) => c.trim()));
        const contacts = buildContacts(
          rows.slice(1),
          tabularResult.nameIdx,
          tabularResult.emailIdx,
          tabularResult.titleIdx,
          tabularResult.companyIdx
        );

        if (contacts.length > 0) {
          return { contacts, errors, warnings };
        }
      }

      const contacts = this.extractFromFreeText(nonEmptyLines);

      if (contacts.length === 0) {
        return {
          contacts: [],
          errors: [
            "Could not automatically detect contact fields in the PDF. Ensure the PDF contains Name, Email, Title, and Company columns or structured contact data.",
          ],
          warnings: ["PDFs with scanned images or complex layouts may not parse correctly."],
        };
      }

      return { contacts, errors, warnings };
    } catch (err) {
      return {
        contacts: [],
        errors: [err instanceof Error ? err.message : "Failed to parse PDF file."],
        warnings: [],
      };
    }
  }

  private extractFromFreeText(lines: string[]): Contact[] {
    const contacts: Contact[] = [];
    const emailRegex = /[^\s@]+@[^\s@]+\.[^\s@]+/g;

    let currentName = "";
    let currentEmail = "";
    let currentTitle = "";
    let currentCompany = "";

    const titleKeywords = [
      "ceo", "cto", "cfo", "coo", "cmo", "vp", "director", "manager",
      "head", "lead", "senior", "junior", "analyst", "engineer",
      "developer", "designer", "consultant", "coordinator", "specialist",
      "executive", "officer", "president", "founder", "partner",
      "associate", "intern", "contractor", "freelancer",
    ];

    const companyKeywords = [
      "inc", "llc", "corp", "ltd", "limited", "company", "group",
      "technologies", "solutions", "services", "systems", "software",
      "consulting", "partners", "ventures", "capital", "holdings",
    ];

    function flushContact() {
      if (currentName && currentEmail && currentTitle && currentCompany) {
        contacts.push({
          id: contacts.length + 1,
          name: currentName,
          email: currentEmail,
          title: currentTitle,
          company: currentCompany,
        });
      }
      currentName = "";
      currentEmail = "";
      currentTitle = "";
      currentCompany = "";
    }

    for (const line of lines) {
      const trimmed = line.trim();

      const emailMatch = trimmed.match(emailRegex);
      if (emailMatch) {
        if (currentEmail && currentName) {
          flushContact();
        }
        currentEmail = emailMatch[0];
        continue;
      }

      const hasTitleKeyword = titleKeywords.some((kw) =>
        trimmed.toLowerCase().includes(kw.toLowerCase())
      );
      if (hasTitleKeyword && !currentTitle) {
        currentTitle = trimmed;
        continue;
      }

      const hasCompanyKeyword = companyKeywords.some((kw) =>
        trimmed.toLowerCase().includes(kw.toLowerCase())
      );
      if (hasCompanyKeyword && !currentCompany) {
        currentCompany = trimmed;
        continue;
      }

      if (!currentName && trimmed.length > 2 && trimmed.length < 60 && !trimmed.includes("@")) {
        const words = trimmed.split(/\s+/);
        if (words.length >= 2 && words.length <= 5 && words.every((w) => /^[A-Z]/.test(w) || w.length <= 3)) {
          currentName = trimmed;
        }
      }
    }

    flushContact();

    return contacts;
  }
}

export const FILE_PARSERS: FileParser[] = [
  new ExcelParser(),
  new CSVParser(),
  new PDFParser(),
];

export function getAllAcceptedExtensions(): string[] {
  return FILE_PARSERS.flatMap((p) => p.getAcceptedExtensions());
}

export function getAllAcceptedMimeTypes(): string[] {
  return FILE_PARSERS.flatMap((p) => p.getAcceptedMimeTypes());
}

export function getParserForFile(file: File): FileParser | null {
  const ext = "." + file.name.split(".").pop()?.toLowerCase();
  return FILE_PARSERS.find(
    (p) =>
      p.getAcceptedExtensions().includes(ext) ||
      p.getAcceptedMimeTypes().includes(file.type)
  ) || null;
}

export async function parseFile(
  file: File,
  onProgress?: (progress: number) => void
): Promise<ParseResult> {
  const parser = getParserForFile(file);
  if (!parser) {
    return {
      contacts: [],
      errors: [`Unsupported file format. Supported: ${getAllAcceptedExtensions().join(", ")}`],
      warnings: [],
    };
  }
  return parser.parse(file, onProgress);
}
