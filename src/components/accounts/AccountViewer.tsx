'use client';

import { useState } from 'react';
import { useConnection } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { AnchorIdl, IdlTypeDef, IdlField } from '@/types/idl';
import { Button } from '@/components/ui/Button';
import { PubkeyInput } from '@/components/forms/PubkeyInput';
import { isValidProgramId } from '@/lib/anchor/idl-fetcher';
import { buildTypesMap, getTypeName } from '@/lib/anchor/idl-parser';
import { getAccountExplorerUrl } from '@/config/networks';
import { useNetworkStore } from '@/store/networkStore';
import {
  ArrowTopRightOnSquareIcon,
  CircleStackIcon,
  CurrencyDollarIcon,
  KeyIcon,
  ExclamationCircleIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';

interface Props {
  idl: AnchorIdl;
}

export function AccountViewer({ idl }: Props) {
  const { connection } = useConnection();
  const { currentNetwork } = useNetworkStore();
  const [address, setAddress] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accountData, setAccountData] = useState<Record<string, unknown> | null>(null);
  const [accountInfo, setAccountInfo] = useState<{ lamports: number; owner: string } | null>(null);

  const accountTypes = idl.accounts || [];
  const typesMap = buildTypesMap(idl.types);

  const handleFetch = async () => {
    setError(null);
    setAccountData(null);
    setAccountInfo(null);

    if (!address.trim()) {
      setError('Please enter an account address');
      return;
    }

    if (!isValidProgramId(address.trim())) {
      setError('Invalid account address');
      return;
    }

    setIsLoading(true);

    try {
      const pubkey = new PublicKey(address.trim());
      const info = await connection.getAccountInfo(pubkey);

      if (!info) {
        setError('Account not found');
        return;
      }

      setAccountInfo({
        lamports: info.lamports,
        owner: info.owner.toBase58(),
      });

      // Try to decode the account data if a type is selected
      if (selectedType) {
        const typeDef = idl.types?.find((t) => t.name === selectedType);
        if (typeDef && typeDef.type.kind === 'struct') {
          // For now, just display raw data
          // Full decoding would require BorshCoder from anchor
          setAccountData({
            _raw: `[${info.data.length} bytes]`,
            _note: 'Full decoding requires connecting the program',
          });
        }
      } else {
        setAccountData({
          _dataLength: info.data.length,
          _raw: info.data.slice(0, 100).toString('hex') + (info.data.length > 100 ? '...' : ''),
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch account');
    } finally {
      setIsLoading(false);
    }
  };

  // Get struct fields for selected type
  const getStructFields = (): IdlField[] | null => {
    if (!selectedType) return null;
    const typeDef = idl.types?.find((t) => t.name === selectedType);
    if (!typeDef || typeDef.type.kind !== 'struct') return null;
    const fields = typeDef.type.fields;
    if (Array.isArray(fields) && fields.length > 0 && typeof fields[0] === 'object' && fields[0] !== null && 'name' in fields[0]) {
      return fields as IdlField[];
    }
    return null;
  };

  const structFields = getStructFields();

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Account Type Selector */}
      {accountTypes.length > 0 && (
        <div className="space-y-1.5 sm:space-y-2">
          <label className="block text-xs sm:text-sm font-medium text-[var(--color-text-secondary)]">
            Account Type (optional)
          </label>
          <div className="relative">
            <CircleStackIcon className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-dim)]" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full pl-8 sm:pl-10 pr-4 py-2 sm:py-2.5 rounded-lg bg-[var(--color-deep)] border border-[var(--color-border)] text-[var(--color-text-primary)] font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-neon-primary)]/20 focus:border-[var(--color-neon-primary)] transition-all appearance-none cursor-pointer"
            >
              <option value="">Select type to decode...</option>
              {accountTypes.map((acc) => (
                <option key={acc.name} value={acc.name}>
                  {acc.name}
                </option>
              ))}
            </select>
            <div className="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="h-4 w-4 text-[var(--color-text-dim)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Address Input */}
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
        <div className="flex-1">
          <PubkeyInput
            label="Account Address"
            value={address}
            onChange={setAddress}
            showWalletButton={false}
          />
        </div>
        <Button onClick={handleFetch} isLoading={isLoading} className="sm:mt-6 w-full sm:w-auto">
          Fetch
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div className="p-2.5 sm:p-3 rounded-lg bg-[var(--color-error)]/10 border border-[var(--color-error)]/20 animate-slide-up">
          <p className="text-xs sm:text-sm text-[var(--color-error)] flex items-center gap-2">
            <ExclamationCircleIcon className="w-4 h-4 flex-shrink-0" />
            {error}
          </p>
        </div>
      )}

      {/* Account Info */}
      {accountInfo && (
        <div className="space-y-3 sm:space-y-4 animate-slide-up">
          <div className="p-3 sm:p-5 rounded-xl bg-[var(--color-surface)]/50 border border-[var(--color-border)] space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <DocumentTextIcon className="h-4 w-4 text-[var(--color-neon-primary)]" />
                <h4 className="text-xs sm:text-sm font-semibold text-[var(--color-text-secondary)]">Account Info</h4>
              </div>
              <a
                href={getAccountExplorerUrl(currentNetwork.id, address)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10px] sm:text-xs text-[var(--color-neon-primary)] hover:text-[var(--color-neon-secondary)] flex items-center gap-1 transition-colors"
              >
                <span className="hidden xs:inline">View on </span>Explorer
                <ArrowTopRightOnSquareIcon className="h-3 w-3" />
              </a>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:gap-4">
              <div className="p-2 sm:p-3 rounded-lg bg-[var(--color-deep)] border border-[var(--color-border)]">
                <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-[var(--color-text-dim)] mb-1">
                  <CurrencyDollarIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  Lamports
                </div>
                <span className="text-xs sm:text-sm text-[var(--color-text-primary)] font-mono">
                  {accountInfo.lamports.toLocaleString()}
                </span>
              </div>
              <div className="p-2 sm:p-3 rounded-lg bg-[var(--color-deep)] border border-[var(--color-border)]">
                <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-[var(--color-text-dim)] mb-1">
                  <CurrencyDollarIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  SOL
                </div>
                <span className="text-xs sm:text-sm text-[var(--color-neon-secondary)] font-mono font-semibold">
                  {(accountInfo.lamports / 1e9).toFixed(9)}
                </span>
              </div>
              <div className="col-span-2 p-2 sm:p-3 rounded-lg bg-[var(--color-deep)] border border-[var(--color-border)]">
                <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-[var(--color-text-dim)] mb-1">
                  <KeyIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  Owner
                </div>
                <span className="text-[10px] sm:text-xs text-[var(--color-text-secondary)] font-mono break-all">
                  {accountInfo.owner}
                </span>
              </div>
            </div>
          </div>

          {/* Account Data */}
          {accountData && (
            <div className="p-3 sm:p-5 rounded-xl bg-[var(--color-surface)]/50 border border-[var(--color-border)] space-y-3 sm:space-y-4">
              <div className="flex items-center gap-2">
                <CircleStackIcon className="h-4 w-4 text-emerald-400" />
                <h4 className="text-xs sm:text-sm font-semibold text-[var(--color-text-secondary)]">Account Data</h4>
              </div>
              {structFields ? (
                <div className="space-y-1">
                  {structFields.map((field) => (
                    <div
                      key={field.name}
                      className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2 sm:py-2.5 px-2 sm:px-3 rounded-lg hover:bg-[var(--color-deep)] transition-colors gap-1 sm:gap-2"
                    >
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="text-xs sm:text-sm text-[var(--color-text-secondary)]">{field.name}</span>
                        <span className="text-[10px] text-[var(--color-text-dim)] px-1.5 py-0.5 rounded bg-[var(--color-deep)] font-mono">
                          {getTypeName(field.type)}
                        </span>
                      </div>
                      <span className="text-xs sm:text-sm text-[var(--color-text-primary)] font-mono break-all">
                        {String(accountData[field.name] ?? '-')}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <pre className="text-[10px] sm:text-xs text-[var(--color-text-muted)] font-mono overflow-x-auto p-2 sm:p-3 rounded-lg bg-[var(--color-deep)] border border-[var(--color-border)]">
                  {JSON.stringify(accountData, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
