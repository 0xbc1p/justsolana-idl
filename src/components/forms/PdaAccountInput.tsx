'use client';

import { useState, useEffect, useMemo } from 'react';
import { PublicKey } from '@solana/web3.js';
import { IdlInstructionAccount, IdlInstruction, AnchorIdl, IdlType } from '@/types/idl';
import { PubkeyInput } from './PubkeyInput';
import { NumberInput } from './NumberInput';
import { StringInput } from './StringInput';
import {
  canAutoDerive,
  getRequiredSeedInputs,
  derivePda,
  deriveConstPda,
  formatSeedValue,
  PdaSeedConfig,
} from '@/lib/anchor/pda-utils';
import {
  KeyIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

interface Props {
  account: IdlInstructionAccount;
  instruction: IdlInstruction;
  idl: AnchorIdl;
  programId: PublicKey;
  value: string;
  onChange: (value: string) => void;
  // External values for resolving seeds from args/accounts
  argValues?: Record<string, unknown>;
  accountValues?: Record<string, string>;
}

export function PdaAccountInput({
  account,
  instruction,
  idl,
  programId,
  value,
  onChange,
  argValues = {},
  accountValues = {},
}: Props) {
  const [seedInputs, setSeedInputs] = useState<Record<string, string>>({});
  const [showSeeds, setShowSeeds] = useState(false);
  const [derivedBump, setDerivedBump] = useState<number | null>(null);
  const [derivationError, setDerivationError] = useState<string | null>(null);
  const [isManualMode, setIsManualMode] = useState(false);

  const seeds = account.pda?.seeds || [];
  const isAutoDerivable = canAutoDerive(seeds);
  const requiredInputs = useMemo(
    () => getRequiredSeedInputs(seeds, instruction, idl),
    [seeds, instruction, idl]
  );

  // Auto-derive for const-only PDAs
  useEffect(() => {
    if (isAutoDerivable && !isManualMode) {
      const result = deriveConstPda(programId, seeds);
      if (result) {
        onChange(result.address.toBase58());
        setDerivedBump(result.bump);
        setDerivationError(null);
      }
    }
  }, [isAutoDerivable, programId, seeds, isManualMode, onChange]);

  // Try to auto-resolve seeds from args and other accounts
  useEffect(() => {
    if (isAutoDerivable || isManualMode || requiredInputs.length === 0) return;

    const resolvedInputs: Record<string, string> = {};
    let allResolved = true;

    for (const seedConfig of requiredInputs) {
      const seedPath = seedConfig.path || seedConfig.name || '';
      let resolved = false;

      // Check if seed is an arg
      if (seedConfig.kind === 'arg') {
        const argName = seedPath.split('.')[0];
        const argValue = argValues[argName];
        if (argValue !== undefined && argValue !== '') {
          // Handle nested paths like "params.round_id"
          if (seedPath.includes('.')) {
            const pathParts = seedPath.split('.');
            let currentValue: unknown = argValue;
            for (let i = 1; i < pathParts.length; i++) {
              if (typeof currentValue === 'object' && currentValue !== null) {
                currentValue = (currentValue as Record<string, unknown>)[pathParts[i]];
              } else {
                currentValue = undefined;
                break;
              }
            }
            if (currentValue !== undefined && currentValue !== '') {
              resolvedInputs[seedPath] = String(currentValue);
              resolved = true;
            }
          } else {
            resolvedInputs[seedPath] = String(argValue);
            resolved = true;
          }
        }
      }

      // Check if seed is an account pubkey
      if (seedConfig.kind === 'account' && seedConfig.type === 'pubkey') {
        const accountName = seedPath;
        const accountValue = accountValues[accountName];
        if (accountValue) {
          resolvedInputs[seedPath] = accountValue;
          resolved = true;
        }
      }

      // Check manual seed inputs
      if (!resolved && seedInputs[seedPath]) {
        resolvedInputs[seedPath] = seedInputs[seedPath];
        resolved = true;
      }

      if (!resolved) {
        allResolved = false;
      }
    }

    // Update seed inputs with resolved values
    if (Object.keys(resolvedInputs).length > 0) {
      setSeedInputs((prev) => ({ ...prev, ...resolvedInputs }));
    }

    // Try to derive PDA if all inputs resolved
    if (allResolved && Object.keys(resolvedInputs).length === requiredInputs.length) {
      try {
        const result = derivePda(programId, seeds, resolvedInputs, requiredInputs);
        onChange(result.address.toBase58());
        setDerivedBump(result.bump);
        setDerivationError(null);
      } catch (e) {
        setDerivationError(e instanceof Error ? e.message : 'Failed to derive PDA');
      }
    }
  }, [
    isAutoDerivable,
    isManualMode,
    requiredInputs,
    argValues,
    accountValues,
    seedInputs,
    programId,
    seeds,
    onChange,
  ]);

  const handleManualDerive = () => {
    setDerivationError(null);
    try {
      const result = derivePda(programId, seeds, seedInputs, requiredInputs);
      onChange(result.address.toBase58());
      setDerivedBump(result.bump);
    } catch (e) {
      setDerivationError(e instanceof Error ? e.message : 'Failed to derive PDA');
    }
  };

  const updateSeedInput = (name: string, val: string) => {
    setSeedInputs((prev) => ({ ...prev, [name]: val }));
    // Clear derived address when seed changes
    onChange('');
    setDerivedBump(null);
  };

  const renderSeedInput = (seed: PdaSeedConfig) => {
    const seedName = seed.name || '';
    const seedValue = seedInputs[seedName] || '';
    const typeLabel = seed.displayType || (typeof seed.type === 'string' ? seed.type : 'unknown');
    const numericTypes = ['u8', 'u16', 'u32', 'u64', 'u128', 'i8', 'i16', 'i32', 'i64', 'i128'];

    // Check if already resolved from args/accounts
    const isAutoResolved =
      (seed.kind === 'arg' && argValues[seedName.split('.')[0]] !== undefined) ||
      (seed.kind === 'account' && seed.type === 'pubkey' && accountValues[seedName]);

    // Numeric types
    if (typeof seed.type === 'string' && numericTypes.includes(seed.type)) {
      return (
        <div key={seedName} className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-blue-400 px-1.5 py-0.5 rounded bg-blue-500/20">
              {typeLabel}
            </span>
            {isAutoResolved && (
              <span className="text-[10px] text-green-400 px-1.5 py-0.5 rounded bg-green-500/20">
                auto
              </span>
            )}
          </div>
          <NumberInput
            label={seedName}
            value={seedValue}
            onChange={(v) => updateSeedInput(seedName, v)}
            numericType={seed.type}
          />
        </div>
      );
    }

    // Pubkey type
    if (seed.type === 'pubkey') {
      return (
        <div key={seedName} className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-purple-400 px-1.5 py-0.5 rounded bg-purple-500/20">
              {typeLabel}
            </span>
            {isAutoResolved && (
              <span className="text-[10px] text-green-400 px-1.5 py-0.5 rounded bg-green-500/20">
                auto
              </span>
            )}
          </div>
          <PubkeyInput
            label={seedName}
            value={seedValue}
            onChange={(v) => updateSeedInput(seedName, v)}
            showWalletButton={true}
          />
        </div>
      );
    }

    // String or default
    return (
      <div key={seedName} className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-green-400 px-1.5 py-0.5 rounded bg-green-500/20">
            {typeLabel}
          </span>
          {isAutoResolved && (
            <span className="text-[10px] text-green-400 px-1.5 py-0.5 rounded bg-green-500/20">
              auto
            </span>
          )}
        </div>
        <StringInput
          label={seedName}
          value={seedValue}
          onChange={(v) => updateSeedInput(seedName, v)}
          placeholder={`Enter ${seedName}`}
        />
      </div>
    );
  };

  // If no PDA, render normal PubkeyInput
  if (!account.pda) {
    return (
      <PubkeyInput
        label={account.name}
        value={value}
        onChange={onChange}
        showWalletButton={account.signer}
      />
    );
  }

  return (
    <div className="space-y-2">
      {/* PDA Header */}
      <div className="flex items-center gap-2 flex-wrap">
        <KeyIcon className="h-3.5 w-3.5 text-purple-400" />
        <span className="text-xs font-medium text-[var(--color-text-secondary)]">
          {account.name}
        </span>
        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30">
          PDA
        </span>
        {isAutoDerivable ? (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-green-500/20 text-green-400 border border-green-500/30">
            <SparklesIcon className="h-3 w-3 inline mr-0.5" />
            auto
          </span>
        ) : value && !isManualMode ? (
          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30">
            <SparklesIcon className="h-3 w-3 inline mr-0.5" />
            derived
          </span>
        ) : null}
      </div>

      {/* Seeds Display */}
      <div className="flex flex-wrap gap-1">
        {seeds.map((seed, i) => (
          <span
            key={i}
            className={`text-[10px] px-1.5 py-0.5 rounded ${
              seed.kind === 'const'
                ? 'bg-green-500/20 text-green-400'
                : 'bg-yellow-500/20 text-yellow-400'
            }`}
          >
            {formatSeedValue(seed)}
          </span>
        ))}
      </div>

      {/* Derived Address Display */}
      {value && !isManualMode && (
        <div className="flex items-center gap-2 p-2 rounded-lg bg-green-500/10 border border-green-500/20">
          <CheckCircleIcon className="h-4 w-4 text-green-400 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <code className="text-[10px] sm:text-xs text-white font-mono truncate block">
              {value}
            </code>
            {derivedBump !== null && (
              <span className="text-[10px] text-gray-500">bump: {derivedBump}</span>
            )}
          </div>
        </div>
      )}

      {/* Manual Mode Toggle / Seed Inputs */}
      {!isAutoDerivable && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowSeeds(!showSeeds)}
            className="flex items-center gap-1 text-xs text-[var(--color-neon-primary)] hover:text-[var(--color-neon-secondary)]"
          >
            {showSeeds ? (
              <ChevronUpIcon className="h-3.5 w-3.5" />
            ) : (
              <ChevronDownIcon className="h-3.5 w-3.5" />
            )}
            {showSeeds ? 'Hide' : 'Show'} seed inputs
          </button>

          {showSeeds && (
            <div className="p-3 rounded-lg bg-[var(--color-surface)]/50 border border-[var(--color-border)] space-y-3">
              {requiredInputs.map((seed) => renderSeedInput(seed))}

              <button
                type="button"
                onClick={handleManualDerive}
                className="w-full px-3 py-2 text-xs font-medium bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 rounded-lg border border-purple-500/30 transition-colors"
              >
                Derive PDA
              </button>

              {derivationError && (
                <p className="text-[10px] text-[var(--color-error)]">{derivationError}</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Manual Override Option */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setIsManualMode(!isManualMode);
            if (!isManualMode) {
              onChange('');
              setDerivedBump(null);
            }
          }}
          className="text-[10px] text-gray-500 hover:text-gray-400 underline"
        >
          {isManualMode ? 'Use PDA derivation' : 'Enter address manually'}
        </button>
      </div>

      {/* Manual Address Input */}
      {isManualMode && (
        <PubkeyInput
          label={`${account.name} (manual)`}
          value={value}
          onChange={onChange}
          showWalletButton={account.signer}
        />
      )}
    </div>
  );
}
