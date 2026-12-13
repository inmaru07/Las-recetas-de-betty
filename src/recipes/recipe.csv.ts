// Utilidades CSV (importación y exportación) para recetas (historia H5.3).
import { RecipeInput, type CsvImportError, type Recipe } from './recipe.model.ts';

export const CSV_HEADERS = [
  'categoryId',
  'title',
  'description',
  'prepMinutes',
  'baseServings',
  'instructions',
] as const;

export type ValidCsvRow = {
  line: number;
  data: RecipeInput;
};

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function serializeRecipesCsv(recipes: readonly Recipe[]): string {
  const lines = [CSV_HEADERS.join(',')];
  for (const recipe of recipes) {
    lines.push(
      [
        escapeCsvCell(recipe.categoryId),
        escapeCsvCell(recipe.title),
        escapeCsvCell(recipe.description),
        escapeCsvCell(recipe.prepMinutes),
        escapeCsvCell(recipe.baseServings),
        escapeCsvCell(recipe.instructions),
      ].join(','),
    );
  }
  return `${lines.join('\n')}\n`;
}

type RawCsvLine = {
  lineNumber: number;
  fields: string[];
};

function splitCsvLines(csvText: string): { rows: RawCsvLine[]; syntaxErrors: CsvImportError[] } {
  const text = csvText.replace(/^\uFEFF/, '');
  const rows: RawCsvLine[] = [];
  const syntaxErrors: CsvImportError[] = [];

  let currentField = '';
  let currentRow: string[] = [];
  let inQuotes = false;
  let lineNumber = 1;
  let rowStartLine = 1;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]!;
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentField += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        if (ch === '\n') lineNumber += 1;
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField);
      currentField = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && next === '\n') {
        i += 1;
      }
      currentRow.push(currentField);
      if (currentRow.some((cell) => cell.trim() !== '')) {
        rows.push({ lineNumber: rowStartLine, fields: currentRow });
      }
      currentField = '';
      currentRow = [];
      lineNumber += 1;
      rowStartLine = lineNumber;
    } else {
      currentField += ch;
    }
  }

  if (inQuotes) {
    syntaxErrors.push({ line: rowStartLine, message: 'Comillas sin cerrar en el archivo CSV' });
  } else if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    if (currentRow.some((cell) => cell.trim() !== '')) {
      rows.push({ lineNumber: rowStartLine, fields: currentRow });
    }
  }

  return { rows, syntaxErrors };
}

function isHeaderRow(fields: readonly string[]): boolean {
  return (
    fields.length === CSV_HEADERS.length &&
    fields[0]?.trim().toLowerCase() === 'categoryid' &&
    fields[1]?.trim().toLowerCase() === 'title'
  );
}

export function parseRecipesCsv(csvText: string): {
  validRows: ValidCsvRow[];
  errors: CsvImportError[];
} {
  const { rows, syntaxErrors } = splitCsvLines(csvText);
  const errors: CsvImportError[] = [...syntaxErrors];
  const validRows: ValidCsvRow[] = [];

  for (let idx = 0; idx < rows.length; idx += 1) {
    const row = rows[idx]!;
    if (idx === 0 && isHeaderRow(row.fields)) {
      continue;
    }

    if (row.fields.length !== CSV_HEADERS.length) {
      errors.push({
        line: row.lineNumber,
        message: `Se esperaban ${CSV_HEADERS.length} columnas y se encontraron ${row.fields.length}`,
      });
      continue;
    }

    const [rawCategory, rawTitle, rawDesc, rawPrep, rawServings, rawInstructions] = row.fields;
    const candidate = {
      categoryId: Number(rawCategory),
      title: rawTitle ?? '',
      description: rawDesc ?? '',
      prepMinutes: Number(rawPrep),
      baseServings: Number(rawServings),
      instructions: rawInstructions ?? '',
    };

    const parsed = RecipeInput.safeParse(candidate);
    if (!parsed.success) {
      const detail = parsed.error.issues.map((issue) => issue.message).join('; ');
      errors.push({ line: row.lineNumber, message: detail });
      continue;
    }

    validRows.push({ line: row.lineNumber, data: parsed.data });
  }

  return { validRows, errors };
}
