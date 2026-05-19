/**
 * CardEditor - Form for creating/editing flashcards.
 * Supports markdown-lite for card content formatting.
 */
import React, { useState, useEffect } from 'react';
import type { FlashCard, Subject, Difficulty, AgeGroup } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface CardEditorProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<FlashCard, 'id' | 'createdAt' | 'updatedAt'>) => void;
  editingCard?: FlashCard | null;
}

/**
 * Card editor form with validation.
 * Supports all card fields including tags and hints.
 */
export function CardEditor({ isOpen, onClose, onSave, editingCard }: CardEditorProps) {
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [hint, setHint] = useState('');
  const [subject, setSubject] = useState<Subject>('math');
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('middle');
  const [tags, setTags] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingCard) {
      setFront(editingCard.front);
      setBack(editingCard.back);
      setHint(editingCard.hint ?? '');
      setSubject(editingCard.subject);
      setDifficulty(editingCard.difficulty);
      setAgeGroup(editingCard.ageGroup);
      setTags(editingCard.tags?.join(', ') ?? '');
    } else {
      resetForm();
    }
  }, [editingCard, isOpen]);

  const resetForm = () => {
    setFront('');
    setBack('');
    setHint('');
    setSubject('math');
    setDifficulty('beginner');
    setAgeGroup('middle');
    setTags('');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!front.trim()) {
      setError('Front (question) is required');
      return;
    }
    if (!back.trim()) {
      setError('Back (answer) is required');
      return;
    }

    onSave({
      front: front.trim(),
      back: back.trim(),
      hint: hint.trim() || undefined,
      subject,
      difficulty,
      ageGroup,
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });

    resetForm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingCard ? 'Edit Card' : 'Create New Card'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="card-front" className="block text-sm font-medium text-[var(--color-text)] mb-1">
            Question (Front)
          </label>
          <textarea
            id="card-front"
            value={front}
            onChange={(e) => setFront(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)]
              bg-[var(--color-bg)] text-[var(--color-text)]
              placeholder:text-[var(--color-text-secondary)]
              focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            placeholder="Enter the question or prompt..."
          />
        </div>

        <div>
          <label htmlFor="card-back" className="block text-sm font-medium text-[var(--color-text)] mb-1">
            Answer (Back)
          </label>
          <textarea
            id="card-back"
            value={back}
            onChange={(e) => setBack(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)]
              bg-[var(--color-bg)] text-[var(--color-text)]
              placeholder:text-[var(--color-text-secondary)]
              focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            placeholder="Enter the answer or explanation..."
          />
        </div>

        <div>
          <label htmlFor="card-hint" className="block text-sm font-medium text-[var(--color-text)] mb-1">
            Hint (optional)
          </label>
          <input
            id="card-hint"
            type="text"
            value={hint}
            onChange={(e) => setHint(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)]
              bg-[var(--color-bg)] text-[var(--color-text)]
              placeholder:text-[var(--color-text-secondary)]
              focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            placeholder="A helpful hint..."
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="card-subject" className="block text-sm font-medium text-[var(--color-text)] mb-1">
              Subject
            </label>
            <select
              id="card-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value as Subject)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)]
                bg-[var(--color-bg)] text-[var(--color-text)]
                focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            >
              <option value="math">Math</option>
              <option value="science">Science</option>
              <option value="language-arts">Language Arts</option>
              <option value="history">History</option>
            </select>
          </div>

          <div>
            <label htmlFor="card-difficulty" className="block text-sm font-medium text-[var(--color-text)] mb-1">
              Difficulty
            </label>
            <select
              id="card-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)]
                bg-[var(--color-bg)] text-[var(--color-text)]
                focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label htmlFor="card-age" className="block text-sm font-medium text-[var(--color-text)] mb-1">
              Age Group
            </label>
            <select
              id="card-age"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)]
                bg-[var(--color-bg)] text-[var(--color-text)]
                focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            >
              <option value="elementary">K-5</option>
              <option value="middle">6-8</option>
              <option value="high">9-12</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="card-tags" className="block text-sm font-medium text-[var(--color-text)] mb-1">
            Tags (comma-separated)
          </label>
          <input
            id="card-tags"
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)]
              bg-[var(--color-bg)] text-[var(--color-text)]
              placeholder:text-[var(--color-text-secondary)]
              focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            placeholder="e.g., algebra, geometry"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-[var(--color-border)]">
          <Button variant="ghost" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {editingCard ? 'Save Changes' : 'Create Card'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
