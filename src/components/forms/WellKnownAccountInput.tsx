'use client';

import { useState, useEffect } from 'react';
import { IdlInstructionAccount } from '@/types/idl';
import { PubkeyInput } from './PubkeyInput';
import {
  getWellKnownAddress,
  getWellKnownDisplayName,
  isTokenProgram,
  TOKEN_PROGRAMS,
} from '@/lib/solana/well-known-accounts';
import {
  CheckCircleIcon,
  CpuChipIcon,
} from '@heroicons/react/24/outline';

interface Props {
  account: IdlInstructionAccount;
  value: string;
  onChange: (value: string) => void;
}

export function WellKnownAccountInput({ account, value, onChange }: Props) {
  const [isManualMode, setIsManualMode] = useState(false);
  const [selectedTokenProgram, setSelectedTokenProgram] = useState<'standard' | 'token2022'>('standard');

  const wellKnownAddress = getWellKnownAddress(account.name);
  const displayName = getWellKnownDisplayName(account.name);
  const isToken = isTokenProgram(account.name);

  // Auto-fill well-known address on mount
  useEffect(() => {
    if (!isManualMode && !isToken && wellKnownAddress && !value) {
      onChange(wellKnownAddress);
    }
  }, [wellKnownAddress, isManualMode, isToken, onChange, value]);

  // Auto-fill token program based on selection
  useEffect(() => {
    if (!isManualMode && isToken) {
      const tokenAddress = TOKEN_PROGRAMS[selectedTokenProgram].address;
      if (value !== tokenAddress) {
        onChange(tokenAddress);
      }
    }
  }, [selectedTokenProgram, isManualMode, isToken, onChange, value]);

  // Token program selector
  if (isToken) {
    return (
      <div className="space-y-2">
        {/* Header */}
        <div className="flex items-center gap-2 flex-wrap">
          <CpuChipIcon className="h-3.5 w-3.5 text-orange-400" />
          <span className="text-xs font-medium text-[var(--color-text-secondary)]">
            {account.name}
          </span>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-orange-500/20 text-orange-400 border border-orange-500/30">
            Token Program
          </span>
        </div>

        {!isManualMode ? (
          <>
            {/* Token Program Selector */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedTokenProgram('standard')}
                className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  selectedTokenProgram === 'standard'
                    ? 'bg-orange-500/20 border-orange-500/50 text-orange-400'
                    : 'bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-subtle)]'
                }`}
              >
                SPL Token
              </button>
              <button
                type="button"
                onClick={() => setSelectedTokenProgram('token2022')}
                className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  selectedTokenProgram === 'token2022'
                    ? 'bg-orange-500/20 border-orange-500/50 text-orange-400'
                    : 'bg-[var(--color-surface)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-border-subtle)]'
                }`}
              >
                Token 2022
              </button>
            </div>

            {/* Selected Address Display */}
            <div className="flex items-center gap-2 p-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
              <CheckCircleIcon className="h-4 w-4 text-orange-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="text-[10px] text-orange-400 block">
                  {TOKEN_PROGRAMS[selectedTokenProgram].name}
                </span>
                <code className="text-[10px] sm:text-xs text-white font-mono truncate block">
                  {TOKEN_PROGRAMS[selectedTokenProgram].address}
                </code>
              </div>
            </div>
          </>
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
            }
          }}
          className="text-[10px] text-gray-500 hover:text-gray-400 underline"
        >
          {isManualMode ? 'Use token program selector' : 'Enter address manually'}
        </button>
      </div>
    );
  }

  // Well-known account (non-token)
  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex items-center gap-2 flex-wrap">
        <CpuChipIcon className="h-3.5 w-3.5 text-emerald-400" />
        <span className="text-xs font-medium text-[var(--color-text-secondary)]">
          {account.name}
        </span>
        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
          {displayName || 'System'}
        </span>
      </div>

      {!isManualMode ? (
        /* Auto-filled Address Display */
        <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <CheckCircleIcon className="h-4 w-4 text-emerald-400 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <code className="text-[10px] sm:text-xs text-white font-mono truncate block">
              {wellKnownAddress}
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
          } else if (wellKnownAddress) {
            onChange(wellKnownAddress);
          }
        }}
        className="text-[10px] text-gray-500 hover:text-gray-400 underline"
      >
        {isManualMode ? 'Use auto-filled address' : 'Enter address manually'}
      </button>
    </div>
  );
}
