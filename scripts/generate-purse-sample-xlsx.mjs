/**
 * Regenerates public/samples/purse-import-sample.xlsx from the same data as purse-import-sample.csv.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = join(root, 'public', 'samples', 'purse-import-sample.xlsx');

const rows = [
  ['username', 'transaction_type', 'amount', 'comment'],
  ['client_a', 'CASH_IN', 50000.0, 'Opening balance'],
  ['client_a', 'CASH_IN', 2500.5, 'Top-up after call'],
  ['client_b', 'CASH_IN', 10000.0, 'Opening balance'],
  ['client_b', 'CASH_OUT', 500.0, 'Manual adjustment'],
];

const worksheet = XLSX.utils.aoa_to_sheet(rows);
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, 'Purse import');
writeFileSync(outPath, XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }));
console.log(`Wrote ${outPath}`);
