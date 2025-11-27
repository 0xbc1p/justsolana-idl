'use client';

import { Switch } from '@headlessui/react';

interface Props {
  value: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}

export function BoolInput({ value, onChange, label }: Props) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-deep)] border border-[var(--color-border)]">
      {label && (
        <label className="text-sm font-medium text-[var(--color-text-secondary)]">{label}</label>
      )}
      <div className="flex items-center gap-3">
        <span className={`text-xs font-mono ${value ? 'text-[var(--color-text-dim)]' : 'text-[var(--color-text-secondary)]'}`}>
          false
        </span>
        <Switch
          checked={value}
          onChange={onChange}
          className={`
            relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-200
            ${value
              ? 'bg-gradient-to-r from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/30'
              : 'bg-[var(--color-surface)] border border-[var(--color-border)]'
            }
          `}
        >
          <span
            className={`
              inline-block h-4 w-4 transform rounded-full transition-all duration-200
              ${value
                ? 'translate-x-6 bg-white'
                : 'translate-x-1 bg-[var(--color-text-dim)]'
              }
            `}
          />
        </Switch>
        <span className={`text-xs font-mono ${value ? 'text-[var(--color-neon-primary)]' : 'text-[var(--color-text-dim)]'}`}>
          true
        </span>
      </div>
    </div>
  );
}
