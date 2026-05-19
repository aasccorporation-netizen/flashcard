/**
 * Import/Export utilities for flashcard data.
 * Supports JSON and CSV formats with validation.
 * Content-agnostic: works with any subject or language.
 */
import type { FlashCard, ImportExportData, CardProgress, SpacedRepetitionEntry } from '../types';
import { APP_VERSION } from './constants';

/** CSV column headers for export */
const CSV_HEADERS = [
  'id', 'front', 'back', 'hint', 'subject',
  'difficulty', 'ageGroup', 'tags', 'createdAt', 'updatedAt',
] as const;

/**
 * Validate a FlashCard object
 * Returns array of error messages, empty if valid
 */
export function validateCard(card: Partial<FlashCard>): string[] {
  const errors: string[] = [];
  if (!card.front || typeof card.front !== 'string' || card.front.trim().length === 0) {
    errors.push('Card front (question) is required');
  }
  if (!card.back || typeof card.back !== 'string' || card.back.trim().length === 0) {
    errors.push('Card back (answer) is required');
  }
  if (card.subject && !['math', 'science', 'language-arts', 'history'].includes(card.subject)) {
    errors.push(`Invalid subject: ${card.subject}`);
  }
  if (card.difficulty && !['beginner', 'intermediate', 'advanced'].includes(card.difficulty)) {
    errors.push(`Invalid difficulty: ${card.difficulty}`);
  }
  if (card.ageGroup && !['elementary', 'middle', 'high'].includes(card.ageGroup)) {
    errors.push(`Invalid age group: ${card.ageGroup}`);
  }
  return errors;
}

/**
 * Export cards to JSON format
 */
export function exportToJSON(
  cards: FlashCard[],
  progress?: Record<string, CardProgress>,
  schedule?: Record<string, SpacedRepetitionEntry>,
): string {
  const data: ImportExportData = {
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    cards,
    progress,
    schedule,
  };
  return JSON.stringify(data, null, 2);
}

/**
 * Import cards from JSON string
 * Returns parsed data or throws on validation failure
 */
export function importFromJSON(jsonString: string): ImportExportData {
  let data: unknown;
  try {
    data = JSON.parse(jsonString);
  } catch {
    throw new Error('Invalid JSON format');
  }

  const importData = data as ImportExportData;

  if (!importData.version) {
    throw new Error('Missing version field');
  }
  if (!Array.isArray(importData.cards)) {
    throw new Error('Missing or invalid cards array');
  }

  // Validate each card
  const errors: string[] = [];
  importData.cards.forEach((card, index) => {
    const cardErrors = validateCard(card);
    cardErrors.forEach((err) => errors.push(`Card ${index + 1}: ${err}`));
  });

  if (errors.length > 0) {
    throw new Error(`Validation errors:\n${errors.join('\n')}`);
  }

  return importData;
}

/**
 * Export cards to CSV format
 */
export function exportToCSV(cards: FlashCard[]): string {
  const header = CSV_HEADERS.join(',');
  const rows = cards.map((card) =>
    CSV_HEADERS.map((key) => {
      const value = card[key as keyof FlashCard];
      if (Array.isArray(value)) {
        return `"${value.join(';')}"`;
      }
      if (typeof value === 'string') {
        // Escape quotes and wrap in quotes if contains comma or newline
        const escaped = value.replace(/"/g, '""');
        if (escaped.includes(',') || escaped.includes('\n')) {
          return `"${escaped}"`;
        }
        return escaped;
      }
      return String(value ?? '');
    }).join(','),
  );

  return [header, ...rows].join('\n');
}

/**
 * Import cards from CSV string
 * Returns array of parsed FlashCards
 */
export function importFromCSV(csvString: string): FlashCard[] {
  const lines = csvString.trim().split('\n');
  if (lines.length < 2) {
    throw new Error('CSV must have a header row and at least one data row');
  }

  const headers = lines[0].split(',').map((h) => h.trim());
  const cards: FlashCard[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const card: Record<string, string> = {};

    headers.forEach((header, index) => {
      card[header] = values[index]?.trim() ?? '';
    });

    const partialCard: Partial<FlashCard> = {
      id: card.id || crypto.randomUUID(),
      front: card.front,
      back: card.back,
      hint: card.hint || undefined,
      subject: card.subject as FlashCard['subject'],
      difficulty: card.difficulty as FlashCard['difficulty'],
      ageGroup: card.ageGroup as FlashCard['ageGroup'],
      tags: card.tags ? card.tags.split(';').map((t) => t.trim()).filter(Boolean) : [],
      createdAt: card.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const cardErrors = validateCard(partialCard);
    if (cardErrors.length > 0) {
      cardErrors.forEach((err) => errors.push(`Row ${i + 1}: ${err}`));
    } else {
      cards.push(partialCard as FlashCard);
    }
  }

  if (errors.length > 0 && cards.length === 0) {
    throw new Error(`CSV import failed:\n${errors.join('\n')}`);
  }

  return cards;
}

/**
 * Simple CSV line parser that handles quoted fields
 */
function parseCSVLine(line: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current);
  return values;
}

/**
 * Download a file in the browser
 */
export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
