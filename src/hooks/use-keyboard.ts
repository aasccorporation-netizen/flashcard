/**
 * Custom hook for keyboard navigation.
 * Supports spacebar to flip, arrow keys to navigate.
 * WCAG 2.1 AA compliant keyboard interactions.
 */
import { useEffect, useCallback } from 'react';

interface KeyboardOptions {
  onFlip?: () => void;
  onNext?: () => void;
  onPrev?: () => void;
  onEscape?: () => void;
  enabled?: boolean;
}

/**
 * useKeyboard - Centralized keyboard event handling.
 * Pedagogical design: Keyboard-only navigation ensures accessibility
 * for students with motor disabilities or screen reader users.
 */
export function useKeyboard(options: KeyboardOptions) {
  const { onFlip, onNext, onPrev, onEscape, enabled = true } = options;

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Don't trigger in input fields
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      switch (event.code) {
        case 'Space':
          event.preventDefault();
          onFlip?.();
          break;
        case 'ArrowRight':
        case 'ArrowDown':
          event.preventDefault();
          onNext?.();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          event.preventDefault();
          onPrev?.();
          break;
        case 'Escape':
          event.preventDefault();
          onEscape?.();
          break;
      }
    },
    [enabled, onFlip, onNext, onPrev, onEscape],
  );

  useEffect(() => {
    if (enabled) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [enabled, handleKeyDown]);
}
