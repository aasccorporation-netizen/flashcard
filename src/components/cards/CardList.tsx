/**
 * CardList - Filterable and searchable list of flashcards.
 * Supports filtering by subject, difficulty, and age group.
 */
import React, { useState, useMemo } from 'react';
import type { FlashCard, Subject, Difficulty, AgeGroup } from '../../types';
import { SubjectBadge, DifficultyBadge, AgeGroupBadge } from '../ui/Badge';

interface CardListProps {
  cards: FlashCard[];
  onEdit?: (card: FlashCard) => void;
  onDelete?: (id: string) => void;
}

type FilterType = 'all' | Subject;
type DifficultyFilter = 'all' | Difficulty;
type AgeFilter = 'all' | AgeGroup;

/**
 * Filterable card list with search.
 * Pedagogical design: Filtering allows students to focus
 * on specific subjects or difficulty levels.
 */
export function CardList({ cards, onEdit, onDelete }: CardListProps) {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState<FilterType>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const [ageFilter, setAgeFilter] = useState<AgeFilter>('all');
  const [sortBy, setSortBy] = useState<'subject' | 'difficulty' | 'ageGroup'>('subject');

  const filteredAndSorted = useMemo(() => {
    let result = [...cards];

    // Search filter
    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter(
        (card) =>
          card.front.toLowerCase().includes(query) ||
          card.back.toLowerCase().includes(query) ||
          card.tags?.some((tag) => tag.toLowerCase().includes(query)),
      );
    }

    // Subject filter
    if (subjectFilter !== 'all') {
      result = result.filter((card) => card.subject === subjectFilter);
    }

    // Difficulty filter
    if (difficultyFilter !== 'all') {
      result = result.filter((card) => card.difficulty === difficultyFilter);
    }

    // Age group filter
    if (ageFilter !== 'all') {
      result = result.filter((card) => card.ageGroup === ageFilter);
    }

    // Sort
    result.sort((a, b) => {
      const aVal = a[sortBy] ?? '';
      const bVal = b[sortBy] ?? '';
      return aVal.localeCompare(bVal);
    });

    return result;
  }, [cards, search, subjectFilter, difficultyFilter, ageFilter, sortBy]);

  return (
    <div className="space-y-4">
      {/* Search and filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex-1 min-w-[200px]">
          <label htmlFor="card-search" className="sr-only">Search cards</label>
          <input
            id="card-search"
            type="search"
            placeholder="Search cards..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)]
              bg-[var(--color-bg)] text-[var(--color-text)]
              placeholder:text-[var(--color-text-secondary)]
              focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          />
        </div>

        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value as FilterType)}
          className="px-3 py-2 rounded-lg border border-[var(--color-border)]
            bg-[var(--color-bg)] text-[var(--color-text)]
            focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          aria-label="Filter by subject"
        >
          <option value="all">All Subjects</option>
          <option value="math">Math</option>
          <option value="science">Science</option>
          <option value="language-arts">Language Arts</option>
          <option value="history">History</option>
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => setDifficultyFilter(e.target.value as DifficultyFilter)}
          className="px-3 py-2 rounded-lg border border-[var(--color-border)]
            bg-[var(--color-bg)] text-[var(--color-text)]
            focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          aria-label="Filter by difficulty"
        >
          <option value="all">All Difficulties</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>

        <select
          value={ageFilter}
          onChange={(e) => setAgeFilter(e.target.value as AgeFilter)}
          className="px-3 py-2 rounded-lg border border-[var(--color-border)]
            bg-[var(--color-bg)] text-[var(--color-text)]
            focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          aria-label="Filter by age group"
        >
          <option value="all">All Ages</option>
          <option value="elementary">K-5</option>
          <option value="middle">6-8</option>
          <option value="high">9-12</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'subject' | 'difficulty' | 'ageGroup')}
          className="px-3 py-2 rounded-lg border border-[var(--color-border)]
            bg-[var(--color-bg)] text-[var(--color-text)]
            focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          aria-label="Sort by"
        >
          <option value="subject">Sort by Subject</option>
          <option value="difficulty">Sort by Difficulty</option>
          <option value="ageGroup">Sort by Age Group</option>
        </select>
      </div>

      {/* Results count */}
      <p className="text-sm text-[var(--color-text-secondary)]">
        Showing {filteredAndSorted.length} of {cards.length} cards
      </p>

      {/* Card grid */}
      {filteredAndSorted.length === 0 ? (
        <div className="text-center py-12 text-[var(--color-text-secondary)]">
          <p className="text-lg">No cards found</p>
          <p className="text-sm mt-1">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAndSorted.map((card) => (
            <div
              key={card.id}
              className="p-4 bg-[var(--color-bg)] border border-[var(--color-border)]
                rounded-xl hover:shadow-md transition-shadow"
            >
              <div className="flex flex-wrap gap-1.5 mb-2">
                <SubjectBadge subject={card.subject} />
                <DifficultyBadge difficulty={card.difficulty} />
                <AgeGroupBadge ageGroup={card.ageGroup} />
              </div>

              <p className="font-medium text-[var(--color-text)] mb-1 line-clamp-2">
                {card.front}
              </p>
              <p className="text-sm text-[var(--color-text-secondary)] line-clamp-2">
                {card.back}
              </p>

              {card.tags && card.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {card.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-1.5 py-0.5 rounded bg-[var(--color-bg-secondary)]
                        text-[var(--color-text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {(onEdit || onDelete) && (
                <div className="flex gap-2 mt-3 pt-3 border-t border-[var(--color-border)]">
                  {onEdit && (
                    <button
                      onClick={() => onEdit(card)}
                      className="text-xs text-[var(--color-primary)] hover:underline"
                    >
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={() => onDelete(card.id)}
                      className="text-xs text-[var(--color-error)] hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
