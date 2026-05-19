/**
 * Badge - Displays a small label or tag.
 * Used for subject, difficulty, and age group indicators.
 */
import React from 'react';
import type { Subject, Difficulty, AgeGroup } from '../../types';

type BadgeVariant = 'subject' | 'difficulty' | 'ageGroup' | 'default';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  subject: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  difficulty: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  ageGroup: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  default: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
};

const subjectLabels: Record<Subject, string> = {
  math: 'Math',
  science: 'Science',
  'language-arts': 'Language Arts',
  history: 'History',
};

const difficultyLabels: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

const ageGroupLabels: Record<AgeGroup, string> = {
  elementary: 'K-5',
  middle: '6-8',
  high: '9-12',
};

/**
 * Renders a label for subject, difficulty, or age group.
 */
export function Badge({ variant = 'default', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
        ${variantStyles[variant]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}

/** Convenience component for displaying a subject badge */
export function SubjectBadge({ subject }: { subject: Subject }) {
  return <Badge variant="subject">{subjectLabels[subject]}</Badge>;
}

/** Convenience component for displaying a difficulty badge */
export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return <Badge variant="difficulty">{difficultyLabels[difficulty]}</Badge>;
}

/** Convenience component for displaying an age group badge */
export function AgeGroupBadge({ ageGroup }: { ageGroup: AgeGroup }) {
  return <Badge variant="ageGroup">{ageGroupLabels[ageGroup]}</Badge>;
}
