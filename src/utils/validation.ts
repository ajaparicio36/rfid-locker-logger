/**
 * Validation utilities
 */

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength (min 8 characters)
 */
export function isValidPassword(password: string): boolean {
  return password.length >= 8;
}

/**
 * Validate non-empty string
 */
export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

/**
 * Validate student ID number format (e.g., "12-3456-78")
 */
export function isValidIdNumber(idNumber: string): boolean {
  const idRegex = /^\d{2}-\d{4}-\d{2}$/;
  return idRegex.test(idNumber);
}
