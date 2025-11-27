'use client';

import { useCallback, useState } from 'react';
import { ArrowUpTrayIcon, DocumentTextIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { parseIdl, validateIdl } from '@/lib/anchor/idl-parser';
import { AnchorIdl } from '@/types/idl';

interface Props {
  onIdlLoaded: (idl: AnchorIdl, address: string) => void;
}

export function IdlUploader({ onIdlLoaded }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);

      if (!file.name.endsWith('.json')) {
        setError('Please upload a JSON file');
        return;
      }

      try {
        const text = await file.text();
        const json = JSON.parse(text);

        const validation = validateIdl(json);
        if (!validation.valid) {
          setError(validation.error || 'Invalid IDL format');
          return;
        }

        const idl = parseIdl(json);
        const address = idl.address || '';

        if (!address) {
          setError('IDL does not contain a program address. Please enter it manually.');
        }

        onIdlLoaded(idl, address);
      } catch (e) {
        setError('Failed to parse JSON file');
      }
    },
    [onIdlLoaded]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        handleFile(file);
      }
    },
    [handleFile]
  );

  return (
    <div className="space-y-3 sm:space-y-4">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          relative border-2 border-dashed rounded-xl p-5 sm:p-8 text-center
          transition-all duration-300 cursor-pointer group
          ${
            isDragging
              ? 'border-[var(--color-neon-primary)] bg-[var(--color-neon-primary)]/5 scale-[1.01]'
              : 'border-[var(--color-border)] hover:border-[var(--color-border-subtle)] hover:bg-[var(--color-surface)]/50'
          }
        `}
      >
        <input
          type="file"
          accept=".json"
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex flex-col items-center gap-3 sm:gap-4">
          <div className={`
            p-3 sm:p-4 rounded-xl sm:rounded-2xl transition-all duration-300
            ${isDragging
              ? 'bg-[var(--color-neon-primary)]/20 scale-110'
              : 'bg-[var(--color-surface)] group-hover:bg-[var(--color-elevated)]'
            }
          `}>
            {isDragging ? (
              <CheckCircleIcon className="h-6 w-6 sm:h-8 sm:w-8 text-[var(--color-neon-primary)]" />
            ) : (
              <ArrowUpTrayIcon className="h-6 w-6 sm:h-8 sm:w-8 text-[var(--color-text-muted)] group-hover:text-[var(--color-neon-primary)] transition-colors" />
            )}
          </div>
          <div>
            <p className="text-xs sm:text-sm text-[var(--color-text-secondary)]">
              <span className="font-medium text-[var(--color-neon-primary)]">Click to upload</span>
              <span className="hidden sm:inline">{' '}or drag and drop</span>
            </p>
            <p className="text-[10px] sm:text-xs text-[var(--color-text-dim)] mt-1 sm:mt-1.5 font-mono">
              .json • IDL file from Anchor build
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-2.5 sm:p-3 rounded-lg bg-[var(--color-error)]/10 border border-[var(--color-error)]/20 animate-slide-up">
          <p className="text-xs sm:text-sm text-[var(--color-error)] flex items-center gap-2">
            <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        </div>
      )}
    </div>
  );
}
