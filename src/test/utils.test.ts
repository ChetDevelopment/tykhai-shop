import { describe, it, expect, beforeEach, vi } from 'vitest';
import { validatePasswordStrength } from '@/lib/validations';
import { generateId, generateSecureToken, formatDate, formatCurrency } from '@/lib/utils';

describe('Validation Utilities', () => {
  describe('validatePasswordStrength', () => {
    it('should return low score for weak password', () => {
      const result = validatePasswordStrength('123456');
      expect(result.score).toBeLessThan(3);
    });

    it('should return high score for strong password', () => {
      const result = validatePasswordStrength('SecureP@ss123!');
      expect(result.score).toBeGreaterThanOrEqual(3);
    });

    it('should provide feedback for weak passwords', () => {
      const result = validatePasswordStrength('password');
      expect(result.feedback).toBeDefined();
    });
  });
});

describe('General Utilities', () => {
  describe('generateId', () => {
    it('should generate a string', () => {
      const id = generateId();
      expect(typeof id).toBe('string');
    });

    it('should generate unique IDs', () => {
      const id1 = generateId();
      const id2 = generateId();
      expect(id1).not.toBe(id2);
    });

    it('should generate IDs of correct length', () => {
      const id = generateId();
      expect(id.length).toBe(12);
    });
  });

  describe('generateSecureToken', () => {
    it('should generate a secure token', () => {
      const token = generateSecureToken();
      expect(typeof token).toBe('string');
      expect(token.length).toBe(32);
    });

    it('should generate unique tokens', () => {
      const token1 = generateSecureToken();
      const token2 = generateSecureToken();
      expect(token1).not.toBe(token2);
    });
  });

  describe('formatDate', () => {
    it('should format date correctly', () => {
      const date = new Date('2024-01-15');
      const formatted = formatDate(date);
      expect(formatted).toContain('2024');
    });

    it('should handle date strings', () => {
      const formatted = formatDate('2024-01-15');
      expect(formatted).toContain('2024');
    });
  });

  describe('formatCurrency', () => {
    it('should format currency correctly', () => {
      const formatted = formatCurrency(29.99, 'USD');
      expect(formatted).toContain('$');
      expect(formatted).toContain('29.99');
    });

    it('should handle different currencies', () => {
      const formatted = formatCurrency(29.99, 'EUR');
      expect(formatted).toContain('€');
    });
  });
});

describe('API Response Helpers', () => {
  it('should create success response', async () => {
    const { successResponse } = await import('@/lib/api-response');
    const response = successResponse({ id: 1, name: 'Test' });
    
    expect(response.success).toBe(true);
    expect(response.data).toEqual({ id: 1, name: 'Test' });
  });

  it('should create error response', async () => {
    const { errorResponse, ApiError } = await import('@/lib/api-response');
    const error = new ApiError('NOT_FOUND', 'Resource not found', 404);
    const response = errorResponse(error);
    
    expect(response.success).toBe(false);
    expect(response.error.code).toBe('NOT_FOUND');
  });
});
