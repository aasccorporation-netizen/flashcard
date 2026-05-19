/**
 * SettingsPage - User settings with age-adaptive theming and accessibility controls.
 * All settings are configurable and persist locally for student privacy.
 * COPPA/FERPA-friendly: zero data collection by default.
 */
import React from 'react';
import type { AgeGroup } from '../../types';
import { useSettingsStore } from '../../store/settings-store';
import { Button } from '../ui/Button';

export function SettingsPage() {
  const { settings, updateSettings, resetSettings, initialized } = useSettingsStore();

  if (!initialized) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin h-8 w-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  const ageGroups: { value: AgeGroup; label: string; description: string; icon: string }[] = [
    {
      value: 'elementary',
      label: 'Elementary (K–5)',
      description: 'Large text, soft colors, simple icons',
      icon: '🎨',
    },
    {
      value: 'middle',
      label: 'Middle School (6–8)',
      description: 'Standard layout with progress tracking',
      icon: '📚',
    },
    {
      value: 'high',
      label: 'High School (9–12)',
      description: 'Advanced features and analytics',
      icon: '🎓',
    },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-[var(--color-text)]">Settings</h2>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          Customize your learning experience. All data stays on your device.
        </p>
      </div>

      {/* Age Group Selection */}
      <section>
        <h3 className="text-lg font-semibold text-[var(--color-text)] mb-3">Age Group</h3>
        <p className="text-sm text-[var(--color-text-secondary)] mb-3">
          Choose the age-appropriate learning experience
        </p>
        <div className="grid gap-3">
          {ageGroups.map((group) => (
            <button
              key={group.value}
              onClick={() => updateSettings({ ageGroup: group.value })}
              className={`flex items-start gap-4 p-4 rounded-xl border-2 text-left transition-all
                ${
                  settings.ageGroup === group.value
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/5'
                    : 'border-[var(--color-border)] hover:border-[var(--color-primary)]'
                }`}
              aria-pressed={settings.ageGroup === group.value}
            >
              <span className="text-2xl">{group.icon}</span>
              <div>
                <p className="font-medium text-[var(--color-text)]">{group.label}</p>
                <p className="text-sm text-[var(--color-text-secondary)]">{group.description}</p>
              </div>
              {settings.ageGroup === group.value && (
                <span className="ml-auto text-[var(--color-primary)]">✓</span>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Study Preferences */}
      <section>
        <h3 className="text-lg font-semibold text-[var(--color-text)] mb-3">Study Preferences</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-[var(--color-text)]">Cards Per Session</p>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Number of cards to review in each session
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  updateSettings({
                    cardsPerSession: Math.max(5, settings.cardsPerSession - 5),
                  })
                }
                className="w-8 h-8 rounded-lg bg-[var(--color-bg-secondary)]
                  flex items-center justify-center text-[var(--color-text)]
                  hover:bg-[var(--color-border)] transition-colors"
                aria-label="Decrease cards per session"
              >
                −
              </button>
              <span className="w-12 text-center font-medium text-[var(--color-text)]">
                {settings.cardsPerSession}
              </span>
              <button
                onClick={() =>
                  updateSettings({
                    cardsPerSession: Math.min(50, settings.cardsPerSession + 5),
                  })
                }
                className="w-8 h-8 rounded-lg bg-[var(--color-bg-secondary)]
                  flex items-center justify-center text-[var(--color-text)]
                  hover:bg-[var(--color-border)] transition-colors"
                aria-label="Increase cards per session"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Accessibility */}
      <section>
        <h3 className="text-lg font-semibold text-[var(--color-text)] mb-3">Accessibility</h3>
        <div className="space-y-4">
          {[
            {
              key: 'dyslexiaFont' as const,
              label: 'Dyslexia-Friendly Font',
              description: 'Uses OpenDyslexic font for easier reading',
            },
            {
              key: 'highContrast' as const,
              label: 'High Contrast Mode',
              description: 'Increases color contrast for better visibility',
            },
            {
              key: 'reducedMotion' as const,
              label: 'Reduced Motion',
              description: 'Disables animations for vestibular sensitivity',
            },
            {
              key: 'soundEnabled' as const,
              label: 'Sound Effects',
              description: 'Audio feedback for correct/incorrect answers',
            },
            {
              key: 'darkMode' as const,
              label: 'Dark Mode',
              description: 'Dark color scheme for low-light environments',
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between py-3 border-b border-[var(--color-border)] last:border-0"
            >
              <div>
                <p className="font-medium text-[var(--color-text)]">{item.label}</p>
                <p className="text-sm text-[var(--color-text-secondary)]">{item.description}</p>
              </div>
              <button
                onClick={() => updateSettings({ [item.key]: !settings[item.key] })}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  settings[item.key]
                    ? 'bg-[var(--color-primary)]'
                    : 'bg-[var(--color-border)]'
                }`}
                role="switch"
                aria-checked={settings[item.key]}
                aria-label={item.label}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    settings[item.key] ? 'translate-x-6' : ''
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Reset */}
      <section className="pt-4 border-t border-[var(--color-border)]">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-[var(--color-text)]">Reset Settings</p>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Restore all settings to their default values
            </p>
          </div>
          <Button variant="danger" onClick={resetSettings}>
            Reset
          </Button>
        </div>
      </section>
    </div>
  );
}
