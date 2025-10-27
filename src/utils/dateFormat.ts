/**
 * Date formatting utilities
 */

import { format, parseISO, formatDistance } from 'date-fns';

/**
 * Format ISO datetime string to readable format
 */
export function formatDateTime(isoString: string): string {
  try {
    return format(parseISO(isoString), 'MMM dd, yyyy hh:mm a');
  } catch {
    return 'Invalid date';
  }
}

/**
 * Format ISO date string to date only
 */
export function formatDate(isoString: string): string {
  try {
    return format(parseISO(isoString), 'MMM dd, yyyy');
  } catch {
    return 'Invalid date';
  }
}

/**
 * Format ISO time string to time only
 */
export function formatTime(isoString: string): string {
  try {
    return format(parseISO(isoString), 'hh:mm a');
  } catch {
    return 'Invalid time';
  }
}

/**
 * Get time difference between two ISO datetime strings
 */
export function getTimeDifference(startIso: string, endIso: string): string {
  try {
    const start = parseISO(startIso);
    const end = parseISO(endIso);
    return formatDistance(start, end);
  } catch {
    return 'Invalid duration';
  }
}

/**
 * Get current date in YYYY-MM-DD format for inputs
 */
export function getTodayString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

/**
 * Convert Date to YYYY-MM-DD format
 */
export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}
