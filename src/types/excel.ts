/**
 * Represents a single row from the Excel file
 */
export interface ExcelTimeEntry {
  /** Column A - Budget name */
  budget: string;
  /** Column C - Description */
  description: string;
  /** Column D - Task/Activity name */
  task: string;
  /** Column H - Email address */
  email: string;
  /** Column K - Start Date */
  startDate: string;
  /** Column L - Start Time */
  startTime: string;
  /** Column P - Duration */
  duration: string;
}

/**
 * Parsed Excel data with metadata
 */
export interface ParsedExcelData {
  entries: ExcelTimeEntry[];
  uniqueBudgets: Set<string>;
  uniqueEmails: Set<string>;
  uniqueTasks: Set<string>;
}


