import fs from 'fs';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';

export async function extractText(filePath, mimetype) {
  if (mimetype === 'application/pdf') {
    const buffer = fs.readFileSync(filePath);
    const result = await pdfParse(buffer);
    return result.text;
  }
  return fs.readFileSync(filePath, 'utf-8');
}
