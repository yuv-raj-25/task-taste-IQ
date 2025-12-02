import pdfParse from "pdf-parse";
import fs from "fs";

export async function extractTextFromPdf(filePath: string): Promise<string> {
  const buffer = fs.readFileSync(filePath);
  const data = await (pdfParse as any).default(buffer);
  return data.text;
}

export function chunkText(text: string, chunkSize = 800): string[] {
  const chunks: string[] = [];
  let current = 0;

  while (current < text.length) {
    chunks.push(text.slice(current, current + chunkSize));
    current += chunkSize;
  }
  return chunks.filter(c => c.trim().length > 0);
}
