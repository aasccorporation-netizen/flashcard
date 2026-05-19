/**
 * ProgressBar - Visual indicator for mastery, progress, and completion.
 * Provides both visual and screen-reader accessible feedback.
 */
import React from 'react';

interface ProgressBarProps {
  /** Current progress value (0-100) */
  value: number;
  /** Optional label shown above the bar */
  label?: string;
  /** Optional helper text */
  helpText?: string;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Show percentage text */
  showPercent?: boolean;
  /** Color based on value */
  color?: 'primary' | 'success' | 'warning' | 'error';
}

/**
 * Accessible progress bar with ARIA attributes.
 * Pedagogical design: Visual progress feedback supports motivation
 * and metacognition - students can see their learning growth.
 */
export function ProgressBar({
  value,
  label,
  helpText,
  size = 'md',
  showPercent = true,
  color = 'primary',
}: ProgressBarProps) {
  const clampedValue = Math.max(0, Math.min(100, value));

  const colorStyles: Record<string, string> = {
    primary: 'bg-[var(--color-primary)]',
    success: 'bg-[var(--color-success)]',
    warning: 'bg-[var(--color-warning)]',
    error: 'bg-[var(--color-error)]',
  };

  const sizeStyles: Record<string, string> = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  // Determine color based on value if using 'auto'
  const autoColor = value >= 80 ? 'success' : value >= 50 ? 'primary' : value >= 25 ? 'warning' : 'error';

  return (
    <div className="w-full">
      {(label || (showPercent && label)) && (
        <div className="flex justify-between items-center mb-1">
          {label && (
            <span className="text-sm font-medium text-[var(--color-text)]">
              {label}
            </span>
          )}
          {showPercent && (
            <span className="text-sm text-[var(--color-text-secondary)]">
              {Math.round(clampedValue)}%
            </span>
          )}
        </div>
      )}
      <div
        className={`w-full bg-[var(--color-bg-secondary)] rounded-full overflow-hidden ${sizeStyles[size]}`}
        role="progressbar"
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? `Progress: ${Math.round(clampedValue)}%`}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${colorStyles[color === 'primary' ? autoColor : color]}`}
          style={{ width: `${clampedValue}%` }}
        />
      </div>
      {helpText && (
        <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
          {helpText}
        </p>
      )}
    </div>
  );
}
