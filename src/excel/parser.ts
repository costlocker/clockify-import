import XLSX from 'xlsx';
import type { ExcelTimeEntry, ParsedExcelData } from '../types/excel.js';
import { normalizeName, normalizeEmail } from '../utils/string-utils.js';

/**
 * Column indices in Excel file (0-based)
 * These constants define which columns contain which data in the Excel file
 */
const COLUMN_INDICES = {
  BUDGET: 0, // Column A
  DESCRIPTION: 2, // Column C
  TASK: 3, // Column D
  EMAIL: 7, // Column H
  START_DATE: 10, // Column K
  START_TIME: 11, // Column L
  DURATION: 15, // Column P
} as const;

/**
 * Excel file parser for time entries
 */
export class ExcelParser {
  /**
   * Parse Excel file and extract time entries
   * @param filePath Path to the Excel file
   * @returns Parsed Excel data with entries and unique values
   */
  static parse(filePath: string): ParsedExcelData {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    if (!worksheet) {
      throw new Error(`Worksheet not found in Excel file: ${filePath}`);
    }

    // Convert to JSON array (first row is header)
    const rows = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: '',
    }) as unknown[][];

    if (rows.length < 2) {
      throw new Error('Excel file must contain at least a header row and one data row');
    }

    // Skip header row (first row)
    const dataRows = rows.slice(1);

    const entries: ExcelTimeEntry[] = [];
    const uniqueBudgets = new Set<string>();
    const uniqueEmails = new Set<string>();
    const uniqueTasks = new Set<string>();

    for (const row of dataRows) {
      const entry = this.parseRow(row);

      // Skip empty rows
      if (!this.isRowEmpty(entry)) {
        entries.push(entry);

        // Track unique values
        if (entry.budget) uniqueBudgets.add(normalizeName(entry.budget));
        if (entry.email) uniqueEmails.add(normalizeEmail(entry.email));
        if (entry.task) uniqueTasks.add(normalizeName(entry.task));
      }
    }

    return {
      entries,
      uniqueBudgets,
      uniqueEmails,
      uniqueTasks,
    };
  }

  /**
   * Parse a single row into ExcelTimeEntry
   */
  private static parseRow(row: unknown[]): ExcelTimeEntry {
    return {
      budget: this.getCellValue(row, COLUMN_INDICES.BUDGET),
      description: this.getCellValue(row, COLUMN_INDICES.DESCRIPTION),
      task: this.getCellValue(row, COLUMN_INDICES.TASK),
      email: this.getCellValue(row, COLUMN_INDICES.EMAIL),
      startDate: this.getCellValue(row, COLUMN_INDICES.START_DATE),
      startTime: this.getCellValue(row, COLUMN_INDICES.START_TIME),
      duration: this.getCellValue(row, COLUMN_INDICES.DURATION),
    };
  }

  /**
   * Check if a row is empty (all required fields are empty)
   */
  private static isRowEmpty(entry: ExcelTimeEntry): boolean {
    return (
      !entry.budget &&
      !entry.task &&
      !entry.email &&
      !entry.startDate &&
      !entry.startTime &&
      !entry.duration
    );
  }

  /**
   * Get cell value from row array
   */
  private static getCellValue(row: unknown[], index: number): string {
    const value = row[index];
    if (value === undefined || value === null) {
      return '';
    }
    return String(value);
  }
}


