/**
 * Tests for validation utilities
 */

import { describe, it, expect } from 'vitest';
import { isValidEmail, isValidPassword, isNonEmpty, isValidIdNumber } from '@/utils/validation';

describe('Validation Utilities', () => {
  describe('isValidEmail', () => {
    it('should validate correct email addresses', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('admin@university.edu')).toBe(true);
      expect(isValidEmail('user.name@domain.co.uk')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('invalid@')).toBe(false);
      expect(isValidEmail('@invalid.com')).toBe(false);
      expect(isValidEmail('invalid@.com')).toBe(false);
      expect(isValidEmail('')).toBe(false);
    });
  });

  describe('isValidPassword', () => {
    it('should validate passwords with 8 or more characters', () => {
      expect(isValidPassword('password123')).toBe(true);
      expect(isValidPassword('12345678')).toBe(true);
      expect(isValidPassword('abcdefgh')).toBe(true);
    });

    it('should reject passwords with less than 8 characters', () => {
      expect(isValidPassword('short')).toBe(false);
      expect(isValidPassword('1234567')).toBe(false);
      expect(isValidPassword('')).toBe(false);
    });
  });

  describe('isNonEmpty', () => {
    it('should validate non-empty strings', () => {
      expect(isNonEmpty('hello')).toBe(true);
      expect(isNonEmpty('a')).toBe(true);
      expect(isNonEmpty('  text  ')).toBe(true);
    });

    it('should reject empty or whitespace-only strings', () => {
      expect(isNonEmpty('')).toBe(false);
      expect(isNonEmpty('   ')).toBe(false);
      expect(isNonEmpty('\t\n')).toBe(false);
    });
  });

  describe('isValidIdNumber', () => {
    it('should validate correct ID number format (NN-NNNN-NN)', () => {
      expect(isValidIdNumber('12-3456-78')).toBe(true);
      expect(isValidIdNumber('99-9999-99')).toBe(true);
      expect(isValidIdNumber('01-0001-01')).toBe(true);
    });

    it('should reject invalid ID number formats', () => {
      expect(isValidIdNumber('12345678')).toBe(false);
      expect(isValidIdNumber('12-345-78')).toBe(false);
      expect(isValidIdNumber('12-34567-8')).toBe(false);
      expect(isValidIdNumber('2021-12345')).toBe(false);
      expect(isValidIdNumber('1-2345-67')).toBe(false);
      expect(isValidIdNumber('')).toBe(false);
    });
  });
});
