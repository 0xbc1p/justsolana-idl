'use client';

import { useState, useEffect } from 'react';
import { IdlInstructionAccount } from '@/types/idl';
import { PubkeyInput } from './PubkeyInput';
import {
  CheckCircleIcon,
  LockClosedIcon,
} from '@heroicons/react/24/outline';

interface Props {
  account: IdlInstructionAccount;
  value: string;
  onChange: (value: string) => void;
}

export function FixedAddressDisplay({ account, value, onChange }: Props) {
  const [isManualMode, setIsManualMode] = useState(false);
  const fixedAddress = account.address!;

  // Auto-fill fixed address on mount
  useEffect(() => {
    if (!isManualMode && !value) {
      onChange(fixedAddress);
    }
  }, [fixedAddress, isManualMode, onChange, value]);

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex items-center gap-2 flex-wrap">
        <LockClosedIcon className="h-3.5 w-3.5 text-gray-400" />
        <span className="text-xs font-medium text-[var(--color-text-secondary)]">
          {account.name}
        </span>
        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-500/20 text-gray-400 border border-gray-500/30">
          Fixed
        </span>
      </div>

      {!isManualMode ? (
        /* Fixed Address Display */
        <div className="flex items-center gap-2 p-2 rounded-lg bg-gray-500/10 border border-gray-500/20">
          <CheckCircleIcon className="h-4 w-4 text-gray-400 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <code className="text-[10px] sm:text-xs text-white font-mono truncate block">
              {fixedAddress}
            </code>
          </div>
        </div>
      ) : (
        <PubkeyInput
          label={`${account.name} (manual)`}
          value={value}
          onChange={onChange}
          showWalletButton={false}
        />
      )}

      {/* Manual Override */}
      <button
        type="button"
        onClick={() => {
          setIsManualMode(!isManualMode);
          if (!isManualMode) {
            onChange('');
          } else {
            onChange(fixedAddress);
          }
        }}
        className="text-[10px] text-gray-500 hover:text-gray-400 underline"
      >
        {isManualMode ? 'Use fixed address' : 'Override address'}
      </button>
    </div>
  );
}
