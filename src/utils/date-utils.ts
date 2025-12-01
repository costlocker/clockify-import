/**
 * Date and time parsing utilities for Excel format
 * 
 * These utilities handle various date/time formats commonly found in Excel files:
 * - Excel serial dates (numeric format)
 * - ISO date strings
 * - Time formats: HH:MM, HH:MM:SS, with optional AM/PM
 * - Duration formats: HH:MM, decimal hours, or minutes
 */

/**
 * Parse date string from Excel format
 * Supports Excel serial dates or ISO date strings
 * @param dateStr Date string to parse
 * @returns Parsed Date object
 * @throws Error if date format is invalid
 */
export function parseDate(dateStr: string): Date {
  // Check if dateStr is an Excel serial date number
  const excelSerial = Number.parseFloat(dateStr);
  if (!Number.isNaN(excelSerial) && excelSerial > 25569) {
    // Excel epoch is January 1, 1900, but Excel incorrectly treats 1900 as a leap year
    // JavaScript Date uses January 1, 1970 as epoch
    // Excel serial date 25569 corresponds to January 1, 1970
    const jsDate = new Date((excelSerial - 25569) * 86400 * 1000);
    return new Date(jsDate.getFullYear(), jsDate.getMonth(), jsDate.getDate());
  }

  // Try parsing as ISO date or other common formats
  const parsed = Date.parse(dateStr);
  if (Number.isNaN(parsed)) {
    throw new Error(`Invalid date format: ${dateStr}`);
  }
  return new Date(parsed);
}

/**
 * Parse time string to minutes from midnight
 * Supports formats like "09:30", "9:30 AM", "21:30", etc.
 * @param timeStr Time string to parse
 * @returns Minutes from midnight
 * @throws Error if time format is invalid
 */
export function parseTime(timeStr: string): number {
  const trimmed = timeStr.trim();

  // Try parsing as HH:MM or HH:MM:SS
  const timeMatch = trimmed.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (timeMatch) {
    let hours = Number.parseInt(timeMatch[1], 10);
    const minutes = Number.parseInt(timeMatch[2], 10);
    const ampm = timeMatch[4]?.toUpperCase();

    if (ampm === 'PM' && hours !== 12) {
      hours += 12;
    } else if (ampm === 'AM' && hours === 12) {
      hours = 0;
    }

    return hours * 60 + minutes;
  }

  // Try parsing as decimal hours (e.g., 9.5 for 9:30)
  const decimal = Number.parseFloat(trimmed);
  if (!Number.isNaN(decimal)) {
    return Math.round(decimal * 60);
  }

  throw new Error(`Invalid time format: ${timeStr}`);
}

/**
 * Parse duration string to minutes
 * Supports formats like "1:30" (1 hour 30 minutes), "90" (90 minutes), "1.5" (1.5 hours), etc.
 * @param durationStr Duration string to parse
 * @returns Duration in minutes
 * @throws Error if duration format is invalid
 */
export function parseDuration(durationStr: string): number {
  const trimmed = durationStr.trim();

  // Try parsing as HH:MM format
  const timeMatch = trimmed.match(/^(\d+):(\d{2})$/);
  if (timeMatch) {
    const hours = Number.parseInt(timeMatch[1], 10);
    const minutes = Number.parseInt(timeMatch[2], 10);
    return hours * 60 + minutes;
  }

  // Try parsing as decimal hours
  const decimal = Number.parseFloat(trimmed);
  if (!Number.isNaN(decimal)) {
    return Math.round(decimal * 60);
  }

  // Try parsing as minutes
  const minutes = Number.parseInt(trimmed, 10);
  if (!Number.isNaN(minutes)) {
    return minutes;
  }

  throw new Error(`Invalid duration format: ${durationStr}`);
}

/**
 * Combine date and time into a single Date object
 * @param dateStr Date string to parse
 * @param timeStr Time string to parse
 * @returns Combined Date object
 */
export function parseDateTime(dateStr: string, timeStr: string): Date {
  const date = parseDate(dateStr);
  const timeMinutes = parseTime(timeStr);
  const hours = Math.floor(timeMinutes / 60);
  const minutes = timeMinutes % 60;

  date.setHours(hours, minutes, 0, 0);
  return date;
}

