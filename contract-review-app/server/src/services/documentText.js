import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import { HttpError } from "../lib/HttpError.js";

const MAX_EXTRACTED_CHARACTERS = 750000;

function normalizeText(text) {
  return text
    .split(String.fromCharCode(0))
    .join("")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n")
    .trim();
}

export async function extractDocumentText(file) {
  const extension = file.originalname.slice(file.originalname.lastIndexOf(".")).toLowerCase();
  const isPdf = extension === ".pdf";
  const isDocx = extension === ".docx";

  if (!isPdf && !isDocx) {
    throw new HttpError(400, "Upload a PDF or DOCX file.");
  }

  const signature = file.buffer.subarray(0, 5).toString("ascii");
  if (isPdf && signature !== "%PDF-") {
    throw new HttpError(400, "The uploaded file is not a valid PDF.");
  }
  if (isDocx && file.buffer.subarray(0, 2).toString("ascii") !== "PK") {
    throw new HttpError(400, "The uploaded file is not a valid DOCX document.");
  }

  let extracted;
  try {
    if (isPdf) {
      const parser = new PDFParse({
        data: file.buffer,
        isEvalSupported: false,
        useSystemFonts: true,
        verbosity: 0,
      });
      try {
        const parsedPdf = await parser.getText();
        extracted = parsedPdf.text;
      } finally {
        await parser.destroy();
      }
    } else {
      const parsedDocx = await mammoth.extractRawText({ buffer: file.buffer });
      extracted = parsedDocx.value;
    }
  } catch {
    throw new HttpError(400, "The document could not be read. Check that it is not damaged or password-protected.");
  }

  const text = normalizeText(extracted);
  if (!text) {
    throw new HttpError(400, "No readable text was found. Scanned PDFs need OCR before review.");
  }
  if (text.length > MAX_EXTRACTED_CHARACTERS) {
    throw new HttpError(413, "The extracted document is too long to review (limit: 750,000 characters).");
  }

  return text;
}
