/**
 * CardManagementPage - Create, edit, delete, import, and export flashcards.
 */
import React, { useState, useCallback } from 'react';
import type { FlashCard } from '../types';
import { useCardStore } from '../store/card-store';
import { CardList } from '../components/cards/CardList';
import { CardEditor } from '../components/cards/CardEditor';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import {
  exportToJSON,
  exportToCSV,
  importFromJSON,
  importFromCSV,
  downloadFile,
} from '../lib/import-export';

export function CardManagementPage() {
  const { cards, addCard, updateCard, deleteCard, loadSampleData, importCards, initialized } =
    useCardStore();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<FlashCard | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importFormat, setImportFormat] = useState<'json' | 'csv'>('json');
  const [importError, setImportError] = useState('');

  const handleCreate = useCallback(() => {
    setEditingCard(null);
    setEditorOpen(true);
  }, []);

  const handleEdit = useCallback((card: FlashCard) => {
    setEditingCard(card);
    setEditorOpen(true);
  }, []);

  const handleSave = useCallback(
    async (data: Omit<FlashCard, 'id' | 'createdAt' | 'updatedAt'>) => {
      if (editingCard) {
        await updateCard(editingCard.id, data);
      } else {
        await addCard(data);
      }
    },
    [editingCard, addCard, updateCard],
  );

  const handleDelete = useCallback(
    async (id: string) => {
      if (window.confirm('Are you sure you want to delete this card?')) {
        await deleteCard(id);
      }
    },
    [deleteCard],
  );

  const handleExportJSON = useCallback(() => {
    const json = exportToJSON(cards);
    downloadFile(json, `flashcards-${new Date().toISOString().split('T')[0]}.json`, 'application/json');
  }, [cards]);

  const handleExportCSV = useCallback(() => {
    const csv = exportToCSV(cards);
    downloadFile(csv, `flashcards-${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
  }, [cards]);

  const handleImport = useCallback(() => {
    setImportError('');
    try {
      let importedCards: FlashCard[];
      if (importFormat === 'json') {
        const data = importFromJSON(importText);
        importedCards = data.cards;
      } else {
        importedCards = importFromCSV(importText);
      }
      importCards(importedCards);
      setImportModalOpen(false);
      setImportText('');
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Import failed');
    }
  }, [importText, importFormat, importCards]);

  if (!initialized) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin h-8 w-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[var(--color-text)]">Card Management</h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            {cards.length} card{cards.length !== 1 ? 's' : ''} in your collection
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={handleExportJSON}>
            Export JSON
          </Button>
          <Button variant="ghost" onClick={handleExportCSV}>
            Export CSV
          </Button>
          <Button variant="secondary" onClick={() => setImportModalOpen(true)}>
            Import
          </Button>
          <Button onClick={handleCreate}>+ New Card</Button>
        </div>
      </div>

      {/* Quick actions */}
      {cards.length === 0 && (
        <div className="p-6 bg-[var(--color-bg)] border border-[var(--color-border)] rounded-xl text-center">
          <p className="text-[var(--color-text-secondary)] mb-4">
            Your flashcard collection is empty. Get started by loading sample data or creating your own cards.
          </p>
          <div className="flex gap-3 justify-center">
            <Button onClick={loadSampleData}>Load Sample Cards (50+)</Button>
            <Button variant="secondary" onClick={handleCreate}>
              Create Your First Card
            </Button>
          </div>
        </div>
      )}

      {/* Card list */}
      <CardList
        cards={cards}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Card editor modal */}
      <CardEditor
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        onSave={handleSave}
        editingCard={editingCard}
      />

      {/* Import modal */}
      <Modal
        isOpen={importModalOpen}
        onClose={() => {
          setImportModalOpen(false);
          setImportError('');
          setImportText('');
        }}
        title="Import Flashcards"
        size="lg"
      >
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() => setImportFormat('json')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                importFormat === 'json'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)]'
              }`}
            >
              JSON
            </button>
            <button
              onClick={() => setImportFormat('csv')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                importFormat === 'csv'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)]'
              }`}
            >
              CSV
            </button>
          </div>

          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={10}
            className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)]
              bg-[var(--color-bg)] text-[var(--color-text)] font-mono text-sm
              placeholder:text-[var(--color-text-secondary)]
              focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            placeholder={
              importFormat === 'json'
                ? 'Paste JSON data here...'
                : 'Paste CSV data here...\nFormat: id,front,back,hint,subject,difficulty,ageGroup,tags,createdAt,updatedAt'
            }
          />

          {importError && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm border border-red-200">
              {importError}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setImportModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleImport} disabled={!importText.trim()}>
              Import
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
