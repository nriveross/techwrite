import pdf from 'pdf-parse';
import * as XLSX from 'xlsx';

export async function extractTextFromPdf(buffer: Buffer) {
  const parsed = await pdf(buffer);
  return parsed.text;
}

export function extractTextFromXlsx(buffer: Buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  return workbook.SheetNames.map((name) => {
    const sheet = workbook.Sheets[name];
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as unknown[][];
    return `${name}:\n${rows.map((r) => r.join(' | ')).join('\n')}`;
  }).join('\n\n');
}

export function chunkText(text: string, chunkSize = 800) {
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += chunkSize) chunks.push(text.slice(i, i + chunkSize));
  return chunks;
}
