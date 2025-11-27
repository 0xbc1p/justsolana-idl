'use client';

import { useState, useEffect, useMemo } from 'react';
import { useConnection } from '@solana/wallet-adapter-react';
import { PublicKey, Keypair } from '@solana/web3.js';
import { Program, AnchorProvider, Idl, BN } from '@coral-xyz/anchor';
import { AnchorIdl, IdlSeed, IdlType, IdlTypeDef } from '@/types/idl';
import { Button } from '@/components/ui/Button';
import { PubkeyInput } from '@/components/forms/PubkeyInput';
import { NumberInput } from '@/components/forms/NumberInput';
import { StringInput } from '@/components/forms/StringInput';
import {
  canAutoDerive,
  getRequiredSeedInputs,
  derivePda,
  deriveConstPda,
  formatSeedValue,
  PdaSeedConfig,
} from '@/lib/anchor/pda-utils';
import { getAccountExplorerUrl } from '@/config/networks';
import { useNetworkStore } from '@/store/networkStore';
import { buildTypesMap, getTypeName } from '@/lib/anchor/idl-parser';
import {
  ArrowTopRightOnSquareIcon,
  CheckCircleIcon,
  KeyIcon,
} from '@heroicons/react/24/outline';

interface Props {
  idl: AnchorIdl;
  programAddress: string;
}

interface AccountTypeWithSeeds {
  name: string;
  seeds?: IdlSeed[];
  isAutoDerivable: boolean;
  requiredInputs: PdaSeedConfig[];
  accountTypeName?: string; // Name in idl.accounts for decoding
  sourceInstruction?: string; // Instruction where this PDA was found
}

interface DecodedAccountData {
  lamports: number;
  owner: string;
  dataLength: number;
  decoded: Record<string, unknown> | null;
}

// Create dummy wallet for read-only provider
const dummyKeypair = Keypair.generate();
const dummyWallet = {
  publicKey: dummyKeypair.publicKey,
  signTransaction: async <T,>(tx: T): Promise<T> => tx,
  signAllTransactions: async <T,>(txs: T[]): Promise<T[]> => txs,
  payer: dummyKeypair,
};

export function PdaAccountViewer({ idl, programAddress }: Props) {
  const { connection } = useConnection();
  const { currentNetwork } = useNetworkStore();
  const [selectedAccount, setSelectedAccount] = useState<string>('');
  const [seedInputs, setSeedInputs] = useState<Record<string, string>>({});
  const [derivedAddress, setDerivedAddress] = useState<string | null>(null);
  const [derivedBump, setDerivedBump] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accountData, setAccountData] = useState<DecodedAccountData | null>(null);

  const programPubkey = useMemo(() => {
    try {
      return new PublicKey(programAddress);
    } catch {
      return null;
    }
  }, [programAddress]);

  const typesMap = useMemo(() => buildTypesMap(idl.types), [idl.types]);

  // Extract accounts with their PDA seeds from instructions
  const accountsWithSeeds = useMemo(() => {
    const accountMap = new Map<string, AccountTypeWithSeeds>();

    // Go through all instructions to find accounts with PDA definitions
    for (const instruction of idl.instructions) {
      for (const account of instruction.accounts) {
        if ('pda' in account && account.pda?.seeds) {
          const existing = accountMap.get(account.name);
          if (!existing) {
            const seeds = account.pda.seeds;
            const isAutoDerivable = canAutoDerive(seeds);
            // Pass instruction context for better type detection
            const requiredInputs = getRequiredSeedInputs(seeds, instruction, idl);

            // Try to find matching account type in idl.accounts
            const accountTypeName = findAccountTypeName(account.name, idl);

            accountMap.set(account.name, {
              name: account.name,
              seeds,
              isAutoDerivable,
              requiredInputs,
              accountTypeName,
              sourceInstruction: instruction.name,
            });
          }
        }
      }
    }

    return Array.from(accountMap.values());
  }, [idl]);

  const selectedAccountInfo = useMemo(() => {
    return accountsWithSeeds.find((a) => a.name === selectedAccount);
  }, [accountsWithSeeds, selectedAccount]);

  // Auto-derive when selecting an auto-derivable account
  useEffect(() => {
    if (selectedAccountInfo?.isAutoDerivable && programPubkey && selectedAccountInfo.seeds) {
      const result = deriveConstPda(programPubkey, selectedAccountInfo.seeds);
      if (result) {
        setDerivedAddress(result.address.toBase58());
        setDerivedBump(result.bump);
        setError(null);
      }
    } else {
      setDerivedAddress(null);
      setDerivedBump(null);
    }
    setSeedInputs({});
    setAccountData(null);
  }, [selectedAccount, selectedAccountInfo, programPubkey]);

  const handleDerive = () => {
    if (!selectedAccountInfo?.seeds || !programPubkey) return;

    setError(null);

    try {
      // Pass seedConfigs for proper type conversion
      const result = derivePda(
        programPubkey,
        selectedAccountInfo.seeds,
        seedInputs,
        selectedAccountInfo.requiredInputs
      );
      setDerivedAddress(result.address.toBase58());
      setDerivedBump(result.bump);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to derive PDA');
      setDerivedAddress(null);
      setDerivedBump(null);
    }
  };

  const handleFetch = async () => {
    if (!derivedAddress || !programPubkey) return;

    setIsLoading(true);
    setError(null);
    setAccountData(null);

    try {
      const pubkey = new PublicKey(derivedAddress);

      // First get raw account info
      const info = await connection.getAccountInfo(pubkey);

      if (!info) {
        setError('Account not found (not initialized yet)');
        return;
      }

      let decoded: Record<string, unknown> | null = null;

      // Try to decode using Anchor if we have account type
      if (selectedAccountInfo?.accountTypeName) {
        try {
          const provider = new AnchorProvider(connection, dummyWallet as any, {
            commitment: 'confirmed',
          });

          const program = new Program(idl as unknown as Idl, provider);

          // Convert account name to camelCase for anchor
          const accountName = toCamelCase(selectedAccountInfo.accountTypeName);

          // Try to fetch and decode using type assertion for dynamic access
          const accountNamespace = program.account as Record<string, { fetch: (address: PublicKey) => Promise<unknown> }>;
          if (accountNamespace[accountName]) {
            const fetchedData = await accountNamespace[accountName].fetch(pubkey);
            decoded = convertBNtoString(fetchedData as Record<string, unknown>);
          }
        } catch (decodeErr) {
          console.error('Failed to decode with Anchor:', decodeErr);
          // Continue without decoded data
        }
      }

      setAccountData({
        lamports: info.lamports,
        owner: info.owner.toBase58(),
        dataLength: info.data.length,
        decoded,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch account');
    } finally {
      setIsLoading(false);
    }
  };

  const updateSeedInput = (name: string, value: string) => {
    setSeedInputs((prev) => ({ ...prev, [name]: value }));
    setDerivedAddress(null);
    setDerivedBump(null);
    setAccountData(null);
  };

  const renderSeedInput = (seed: PdaSeedConfig) => {
    const value = seedInputs[seed.name || ''] || '';
    const typeLabel = seed.displayType || (typeof seed.type === 'string' ? seed.type : 'unknown');
    const numericTypes = ['u8', 'u16', 'u32', 'u64', 'u128', 'i8', 'i16', 'i32', 'i64', 'i128'];

    // Check numeric types FIRST (highest priority based on detected type)
    if (typeof seed.type === 'string' && numericTypes.includes(seed.type)) {
      return (
        <div key={seed.name} className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs text-blue-400 px-1.5 py-0.5 rounded bg-blue-500/20">
              {typeLabel}
            </span>
          </div>
          <NumberInput
            label={seed.name}
            value={value}
            onChange={(v) => updateSeedInput(seed.name || '', v)}
            numericType={seed.type}
          />
        </div>
      );
    }

    // Pubkey type (only when type is explicitly 'pubkey')
    if (seed.type === 'pubkey') {
      return (
        <div key={seed.name} className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs text-purple-400 px-1.5 py-0.5 rounded bg-purple-500/20">
              {typeLabel}
            </span>
          </div>
          <PubkeyInput
            label={seed.name}
            value={value}
            onChange={(v) => updateSeedInput(seed.name || '', v)}
            showWalletButton={true}
          />
        </div>
      );
    }

    // String or default - use simple text input (no validation)
    return (
      <div key={seed.name} className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-xs text-green-400 px-1.5 py-0.5 rounded bg-green-500/20">
            {typeLabel}
          </span>
        </div>
        <StringInput
          label={seed.name}
          value={value}
          onChange={(v) => updateSeedInput(seed.name || '', v)}
          placeholder={`Enter ${seed.name}`}
        />
      </div>
    );
  };

  if (accountsWithSeeds.length === 0) {
    return (
      <div className="text-center py-6 sm:py-8 text-gray-500">
        <KeyIcon className="h-10 w-10 sm:h-12 sm:w-12 mx-auto mb-2 sm:mb-3 opacity-50" />
        <p className="text-sm sm:text-base">No PDA accounts found in this program's IDL</p>
        <p className="text-xs sm:text-sm mt-1">
          PDA seeds are defined in instruction accounts
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Account Selector */}
      <div>
        <label className="block text-xs sm:text-sm font-medium text-gray-300 mb-1.5 sm:mb-2">
          Select PDA Account
        </label>
        <div className="grid grid-cols-1 gap-2">
          {accountsWithSeeds.map((account) => (
            <button
              key={account.name}
              onClick={() => setSelectedAccount(account.name)}
              className={`
                p-2.5 sm:p-3 rounded-lg text-left transition-colors border
                ${
                  selectedAccount === account.name
                    ? 'bg-purple-500/20 border-purple-500/50'
                    : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
                }
              `}
            >
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <KeyIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-purple-400" />
                <span className="font-medium text-white text-sm sm:text-base truncate">{account.name}</span>
                {account.accountTypeName && (
                  <span className="text-[10px] sm:text-xs text-gray-500">
                    ({account.accountTypeName})
                  </span>
                )}
              </div>
              <div className="mt-1 flex flex-wrap gap-1">
                {account.seeds?.map((seed, i) => (
                  <span
                    key={i}
                    className={`
                      text-[10px] sm:text-xs px-1.5 py-0.5 rounded
                      ${
                        seed.kind === 'const'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-yellow-500/20 text-yellow-400'
                      }
                    `}
                  >
                    {formatSeedValue(seed)}
                  </span>
                ))}
              </div>
              {account.isAutoDerivable && (
                <span className="text-[10px] sm:text-xs text-green-400 mt-1 block">
                  ✓ Auto-derivable
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Account Details */}
      {selectedAccountInfo && (
        <div className="space-y-3 sm:space-y-4">
          {/* Seed Inputs */}
          {selectedAccountInfo.requiredInputs.length > 0 && (
            <div className="p-3 sm:p-4 rounded-lg bg-gray-800/50 space-y-3 sm:space-y-4">
              <h4 className="text-xs sm:text-sm font-semibold text-gray-300">
                Seed Parameters
              </h4>
              <div className="space-y-2 sm:space-y-3">
                {selectedAccountInfo.requiredInputs.map((seed) =>
                  renderSeedInput(seed)
                )}
              </div>
              <Button onClick={handleDerive} size="sm" className="w-full sm:w-auto">
                Derive PDA
              </Button>
            </div>
          )}

          {/* Derived Address */}
          {derivedAddress && (
            <div className="p-3 sm:p-4 rounded-lg bg-green-500/10 border border-green-500/20">
              <div className="flex items-start gap-2 sm:gap-3">
                <CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium text-green-400">
                    PDA Derived Successfully
                  </p>
                  <div className="mt-1.5 sm:mt-2 space-y-1">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <span className="text-[10px] sm:text-xs text-gray-500">Address:</span>
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <code className="text-[10px] sm:text-xs text-white font-mono bg-gray-800 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded truncate max-w-[200px] sm:max-w-none">
                          {derivedAddress}
                        </code>
                        <a
                          href={getAccountExplorerUrl(currentNetwork.id, derivedAddress)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-purple-400 hover:text-purple-300 flex-shrink-0"
                        >
                          <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </a>
                      </div>
                    </div>
                    {derivedBump !== null && (
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="text-[10px] sm:text-xs text-gray-500">Bump:</span>
                        <code className="text-[10px] sm:text-xs text-white font-mono bg-gray-800 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded">
                          {derivedBump}
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Fetch Button */}
              <div className="mt-3 sm:mt-4">
                <Button onClick={handleFetch} isLoading={isLoading} size="sm" className="w-full sm:w-auto">
                  <span className="hidden sm:inline">Fetch & Decode Account</span>
                  <span className="sm:hidden">Fetch Account</span>
                </Button>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="p-2.5 sm:p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              <p className="text-xs sm:text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Account Data */}
          {accountData && (
            <div className="space-y-3 sm:space-y-4">
              {/* Basic Info */}
              <div className="p-3 sm:p-4 rounded-lg bg-gray-800/50 space-y-2 sm:space-y-3">
                <h4 className="text-xs sm:text-sm font-semibold text-gray-300">
                  Account Info
                </h4>
                <div className="grid grid-cols-2 gap-2 sm:gap-4 text-xs sm:text-sm">
                  <div>
                    <span className="text-gray-500">Lamports:</span>
                    <span className="ml-1 sm:ml-2 text-white font-mono">
                      {accountData.lamports.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">SOL:</span>
                    <span className="ml-1 sm:ml-2 text-white font-mono">
                      {(accountData.lamports / 1e9).toFixed(9)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Size:</span>
                    <span className="ml-1 sm:ml-2 text-white font-mono">
                      {accountData.dataLength}b
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-500">Owner:</span>
                    <span className="ml-1 sm:ml-2 text-white font-mono text-[10px] sm:text-xs break-all">
                      {accountData.owner}
                    </span>
                  </div>
                </div>
              </div>

              {/* Decoded Data */}
              {accountData.decoded && (
                <div className="p-3 sm:p-4 rounded-lg bg-gray-800/50 space-y-2 sm:space-y-3">
                  <h4 className="text-xs sm:text-sm font-semibold text-gray-300">
                    Decoded Data
                  </h4>
                  <div className="space-y-1 sm:space-y-2">
                    {Object.entries(accountData.decoded).map(([key, value]) => (
                      <div
                        key={key}
                        className="flex flex-col sm:flex-row sm:justify-between sm:items-start py-1.5 sm:py-2 border-b border-gray-700 last:border-0 gap-0.5 sm:gap-2"
                      >
                        <span className="text-xs sm:text-sm text-gray-400">{key}</span>
                        <span className="text-xs sm:text-sm text-white font-mono sm:text-right max-w-full sm:max-w-[60%] break-all">
                          {formatValue(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Raw JSON if decoded */}
              {accountData.decoded && (
                <details className="p-3 sm:p-4 rounded-lg bg-gray-800/50">
                  <summary className="text-xs sm:text-sm font-semibold text-gray-300 cursor-pointer">
                    Raw JSON
                  </summary>
                  <pre className="mt-2 sm:mt-3 text-[10px] sm:text-xs text-gray-400 font-mono overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(accountData.decoded, null, 2)}
                  </pre>
                </details>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Helper: Find account type name from IDL
function findAccountTypeName(accountName: string, idl: AnchorIdl): string | undefined {
  // Check if there's a matching account in idl.accounts
  if (idl.accounts) {
    // Try exact match first
    const exact = idl.accounts.find(
      (a) => a.name.toLowerCase() === accountName.toLowerCase()
    );
    if (exact) return exact.name;

    // Try without common suffixes/prefixes
    const normalized = accountName
      .replace(/^(account|state|data)_?/i, '')
      .replace(/_?(account|state|data)$/i, '');

    const partial = idl.accounts.find(
      (a) => a.name.toLowerCase().includes(normalized.toLowerCase()) ||
             normalized.toLowerCase().includes(a.name.toLowerCase())
    );
    if (partial) return partial.name;
  }

  // Check types for struct definitions
  if (idl.types) {
    const typeMatch = idl.types.find(
      (t) => t.name.toLowerCase() === accountName.toLowerCase() && t.type.kind === 'struct'
    );
    if (typeMatch) return typeMatch.name;
  }

  return undefined;
}

// Helper: Convert PascalCase/snake_case to camelCase
function toCamelCase(str: string): string {
  return str
    .replace(/[-_](.)/g, (_, c) => c.toUpperCase())
    .replace(/^(.)/, (_, c) => c.toLowerCase());
}

// Helper: Convert BN to string recursively
function convertBNtoString(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (value instanceof BN) {
      result[key] = value.toString();
    } else if (value instanceof PublicKey) {
      result[key] = value.toBase58();
    } else if (Array.isArray(value)) {
      result[key] = value.map((v) => {
        if (v instanceof BN) return v.toString();
        if (v instanceof PublicKey) return v.toBase58();
        if (typeof v === 'object' && v !== null) return convertBNtoString(v as Record<string, unknown>);
        return v;
      });
    } else if (typeof value === 'object' && value !== null) {
      result[key] = convertBNtoString(value as Record<string, unknown>);
    } else {
      result[key] = value;
    }
  }

  return result;
}

// Helper: Format value for display
function formatValue(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'bigint') return value.toString();
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    if (value.length <= 3) return `[${value.map(formatValue).join(', ')}]`;
    return `[${value.slice(0, 3).map(formatValue).join(', ')}... +${value.length - 3}]`;
  }
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }
  return String(value);
}
