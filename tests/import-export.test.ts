import { describe, it, expect } from 'vitest';
import {
  validateCard,
  exportToJSON,
  importFromJSON,
  exportToCSV,
  importFromCSV,
} from '../src/lib/import-export';
import type { FlashCard } from '../src/types';

const sampleCard: FlashCard = {
  id: 'test-1',
  front: 'What is 2+2?',
  back: '4',
  hint: 'The answer is between 3 and 5',
  subject: 'math',
  difficulty: 'beginner',
  ageGroup: 'elementary',
  tags: ['addition', 'basics'],
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('Import/Export Utilities', () => {
  describe('validateCard', () => {
    it('returns empty errors for a valid card', () => {
      const errors = validateCard(sampleCard);
      expect(errors).toHaveLength(0);
    });

    it('returns error for missing front', () => {
      const errors = validateCard({ ...sampleCard, front: '' });
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toContain('front');
    });

    it('returns error for missing back', () => {
      const errors = validateCard({ ...sampleCard, back: '' });
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toContain('back');
    });

    it('returns error for invalid subject', () => {
      const errors = validateCard({ ...sampleCard, subject: 'invalid-subject' as FlashCard['subject'] });
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toContain('subject');
    });

    it('returns error for invalid difficulty', () => {
      const errors = validateCard({
        ...sampleCard,
        difficulty: 'invalid' as FlashCard['difficulty'],
      });
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toContain('difficulty');
    });

    it('returns error for invalid age group', () => {
      const errors = validateCard({
        ...sampleCard,
        ageGroup: 'invalid' as FlashCard['ageGroup'],
      });
      expect(errors.length).toBeGreaterThan(0);
      expect(errors[0]).toContain('age group');
    });
  });

  describe('JSON Import/Export', () => {
    it('exports cards to JSON string', () => {
      const json = exportToJSON([sampleCard]);
      const parsed = JSON.parse(json);
      expect(parsed.version).toBeTruthy();
      expect(parsed.exportedAt).toBeTruthy();
      expect(parsed.cards).toHaveLength(1);
      expect(parsed.cards[0].front).toBe('What is 2+2?');
    });

    it('imports valid JSON data', () => {
      const json = exportToJSON([sampleCard]);
      const data = importFromJSON(json);
      expect(data.cards).toHaveLength(1);
      expect(data.cards[0].front).toBe('What is 2+2?');
    });

    it('throws on invalid JSON', () => {
      expect(() => importFromJSON('invalid json')).toThrow('Invalid JSON format');
    });

    it('throws on missing version field', () => {
      expect(() => importFromJSON(JSON.stringify({ cards: [] }))).toThrow('Missing version');
    });

    it('throws on missing cards array', () => {
      expect(() =>
        importFromJSON(JSON.stringify({ version: '1.0.0' })),
      ).toThrow('Missing or invalid cards');
    });

    it('throws on invalid card data', () => {
      const invalidData = {
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        cards: [{ id: '1', front: '', back: '' }],
      };
      expect(() => importFromJSON(JSON.stringify(invalidData))).toThrow('Validation errors');
    });

    it('preserves progress and schedule when exporting', () => {
      const progress = {
        'test-1': {
          cardId: 'test-1',
          totalReviews: 5,
          correctCount: 4,
          mastery: 80,
          streak: 3,
          bestStreak: 5,
          lastStudied: new Date().toISOString(),
        },
      };
      const json = exportToJSON([sampleCard], progress);
      const parsed = JSON.parse(json);
      expect(parsed.progress['test-1'].mastery).toBe(80);
    });
  });

  describe('CSV Import/Export', () => {
    it('exports cards to CSV string', () => {
      const csv = exportToCSV([sampleCard]);
      expect(csv).toContain('id,front,back');
      expect(csv).toContain('What is 2+2?');
      expect(csv).toContain('4');
    });

    it('imports valid CSV data', () => {
      const csv = exportToCSV([sampleCard]);
      const cards = importFromCSV(csv);
      expect(cards).toHaveLength(1);
      expect(cards[0].front).toBe('What is 2+2?');
    });

    it('throws on CSV with only header', () => {
      expect(() => importFromCSV('id,front,back')).toThrow('must have a header');
    });

    it('handles quoted fields with commas', () => {
      const cardWithComma: FlashCard = {
        ...sampleCard,
        front: 'What is 2, 2?',
        back: 'The answer is 4, of course!',
      };
      const csv = exportToCSV([cardWithComma]);
      const cards = importFromCSV(csv);
      expect(cards[0].front).toBe('What is 2, 2?');
      expect(cards[0].back).toBe('The answer is 4, of course!');
    });

    it('handles empty hint field', () => {
      const cardNoHint: FlashCard = {
        ...sampleCard,
        hint: undefined,
      };
      const csv = exportToCSV([cardNoHint]);
      const cards = importFromCSV(csv);
      expect(cards[0].hint).toBeUndefined();
    });
  });
});
