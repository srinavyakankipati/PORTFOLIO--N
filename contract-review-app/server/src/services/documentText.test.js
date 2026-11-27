import assert from "node:assert/strict";
import test from "node:test";
import { extractDocumentText } from "./documentText.js";

function createPdf(text) {
  const stream = `BT /F1 12 Tf 72 720 Td (${text}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(Buffer.byteLength(pdf, "ascii"));
    pdf += `${index + 1} 0 obj\n${objects[index]}\nendobj\n`;
  }

  const crossReferenceOffset = Buffer.byteLength(pdf, "ascii");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${crossReferenceOffset}\n%%EOF`;
  return Buffer.from(pdf, "ascii");
}

test("extracts searchable text from a valid PDF upload", async () => {
  const text = await extractDocumentText({
    originalname: "sample.pdf",
    buffer: createPdf("Payment due within thirty days."),
  });

  assert.match(text, /Payment due within thirty days/i);
});

test("rejects a PDF with an invalid file signature", async () => {
  await assert.rejects(
    extractDocumentText({
      originalname: "not-a-pdf.pdf",
      buffer: Buffer.from("plain text"),
    }),
    { status: 400, message: "The uploaded file is not a valid PDF." },
  );
});
