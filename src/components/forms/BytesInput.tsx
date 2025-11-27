'use client';

import { useState } from 'react';
import { CodeBracketSquareIcon } from '@heroicons/react/24/outline';

interface Props {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  error?: string;
}

type Format = 'hex' | 'base58';

export function BytesInput({ value, onChange, label, error }: Props) {
  const [format, setFormat] = useState<Format>('hex');

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-[var(--color-text-secondary)]">
          {label}
        </label>
      )}
      <div className="flex gap-2">
        <div className="relative">
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as Format)}
            className="px-3 py-2.5 pr-8 rounded-lg bg-[var(--color-deep)] border border-[var(--color-border)] text-[var(--color-text-primary)] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[var(--color-neon-primary)]/20 focus:border-[var(--color-neon-primary)] transition-all appearance-none cursor-pointer"
          >
            <option value="hex">Hex</option>
            <option value="base58">Base58</option>
          </select>
          <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg className="h-4 w-4 text-[var(--color-text-dim)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
        <div className="flex-1 relative">
          <CodeBracketSquareIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-dim)]" />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={format === 'hex' ? '0x...' : 'Base58 encoded'}
            className={`
              w-full pl-10 pr-3 py-2.5 rounded-lg
              bg-[var(--color-deep)] border
              text-[var(--color-text-primary)] placeholder-[var(--color-text-dim)] font-mono text-sm
              focus:outline-none focus:ring-2 focus:ring-[var(--color-neon-primary)]/20 focus:border-[var(--color-neon-primary)]
              transition-all
              ${error
                ? 'border-[var(--color-error)] focus:ring-[var(--color-error)]/20'
                : 'border-[var(--color-border)]'
              }
            `}
          />
        </div>
      </div>
      {error && (
        <p className="text-xs text-[var(--color-error)] flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
