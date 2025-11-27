'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { parseIdl, validateIdl } from '@/lib/anchor/idl-parser';
import { isValidProgramId } from '@/lib/anchor/idl-fetcher';
import { AnchorIdl } from '@/types/idl';
import { CodeBracketIcon, ExclamationCircleIcon, CheckIcon } from '@heroicons/react/24/outline';

interface Props {
  onIdlLoaded: (idl: AnchorIdl, address: string) => void;
}

export function IdlPaster({ onIdlLoaded }: Props) {
  const [jsonText, setJsonText] = useState('');
  const [address, setAddress] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLoad = () => {
    setError(null);

    if (!jsonText.trim()) {
      setError('Please paste the IDL JSON');
      return;
    }

    try {
      const json = JSON.parse(jsonText);

      const validation = validateIdl(json);
      if (!validation.valid) {
        setError(validation.error || 'Invalid IDL format');
        return;
      }

      const idl = parseIdl(json);
      let programAddress = idl.address || address.trim();

      if (!programAddress) {
        setError('Please enter a program address');
        return;
      }

      if (!isValidProgramId(programAddress)) {
        setError('Invalid program address');
        return;
      }

      onIdlLoaded(idl, programAddress);
    } catch (e) {
      setError('Failed to parse JSON. Please check the format.');
    }
  };

  const lineCount = jsonText.split('\n').length;
  const charCount = jsonText.length;

  return (
    <div className="space-y-3 sm:space-y-4">
      <Input
        label="Program Address"
        placeholder="Enter address if not in IDL"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        hint="Required if IDL doesn't include address"
        icon={<CodeBracketIcon className="h-4 w-4" />}
      />

      <div className="space-y-1.5 sm:space-y-2">
        <label className="block text-xs sm:text-sm font-medium text-[var(--color-text-secondary)]">
          IDL JSON
        </label>
        <div className="relative">
          <Textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder={`{
  "address": "...",
  "metadata": { "name": "..." },
  "instructions": [...]
}`}
            rows={8}
            className="sm:rows-12"
          />
          {/* Character/line count indicator */}
          {jsonText && (
            <div className="absolute bottom-2 sm:bottom-3 right-2 sm:right-3 flex items-center gap-2 sm:gap-3 text-[10px] text-[var(--color-text-dim)] font-mono">
              <span>{lineCount} lines</span>
              <span className="w-px h-3 bg-[var(--color-border)]" />
              <span>{charCount.toLocaleString()} chars</span>
            </div>
          )}
        </div>
      </div>

      <Button onClick={handleLoad} className="w-full text-sm sm:text-base">
        <CheckIcon className="h-4 w-4 mr-1.5 sm:mr-2" />
        Load IDL
      </Button>

      {error && (
        <div className="p-2.5 sm:p-3 rounded-lg bg-[var(--color-error)]/10 border border-[var(--color-error)]/20 animate-slide-up">
          <p className="text-xs sm:text-sm text-[var(--color-error)] flex items-center gap-2">
            <ExclamationCircleIcon className="w-4 h-4 flex-shrink-0" />
            {error}
          </p>
        </div>
      )}
    </div>
  );
}
