'use client';

import { useState, useMemo } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { IdlInstruction, IdlTypeDef, IdlInstructionAccount, AnchorIdl } from '@/types/idl';
import { flattenAccounts, buildTypesMap } from '@/lib/anchor/idl-parser';
import { Button } from '@/components/ui/Button';
import { PubkeyInput } from '@/components/forms/PubkeyInput';
import { PdaAccountInput } from '@/components/forms/PdaAccountInput';
import { WellKnownAccountInput } from '@/components/forms/WellKnownAccountInput';
import { FixedAddressDisplay } from '@/components/forms/FixedAddressDisplay';
import { DynamicField } from '@/components/forms/DynamicField';
import { TransactionResult } from '@/types/program';
import { getExplorerUrl } from '@/config/networks';
import { useNetworkStore } from '@/store/networkStore';
import { getWellKnownAddress, isTokenProgram } from '@/lib/solana/well-known-accounts';
import {
  ArrowTopRightOnSquareIcon,
  CheckCircleIcon,
  XCircleIcon,
  CubeIcon,
  VariableIcon,
  WalletIcon,
} from '@heroicons/react/24/outline';

interface Props {
  instruction: IdlInstruction;
  idl: AnchorIdl;
  programId: string;
  types?: IdlTypeDef[];
  onExecute: (
    accounts: Record<string, string>,
    args: Record<string, unknown>
  ) => Promise<TransactionResult>;
  isLoading: boolean;
}

export function InstructionForm({ instruction, idl, programId, types, onExecute, isLoading }: Props) {
  const { publicKey } = useWallet();
  const { currentNetwork } = useNetworkStore();
  const [accounts, setAccounts] = useState<Record<string, string>>({});
  const [args, setArgs] = useState<Record<string, unknown>>({});
  const [result, setResult] = useState<TransactionResult | null>(null);

  const flattenedAccounts = useMemo(
    () => flattenAccounts(instruction.accounts),
    [instruction.accounts]
  );

  const typesMap = useMemo(() => buildTypesMap(types), [types]);

  const programPubkey = useMemo(() => {
    try {
      return new PublicKey(programId);
    } catch {
      return null;
    }
  }, [programId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);

    const txResult = await onExecute(accounts, args);
    setResult(txResult);
  };

  const updateAccount = (name: string, value: string) => {
    setAccounts((prev) => ({ ...prev, [name]: value }));
  };

  const updateArg = (name: string, value: unknown) => {
    setArgs((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      {/* Accounts Section */}
      {flattenedAccounts.length > 0 && (
        <div className="space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2">
            <CubeIcon className="h-4 w-4 text-[var(--color-neon-primary)]" />
            <h4 className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">
              Accounts
            </h4>
          </div>
          <div className="space-y-3 sm:space-y-4">
            {flattenedAccounts.map((account: IdlInstructionAccount) => (
              <div key={account.name} className="space-y-1.5 sm:space-y-2">
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                  {account.writable && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      writable
                    </span>
                  )}
                  {account.signer && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[var(--color-neon-primary)]/20 text-[var(--color-neon-primary)] border border-[var(--color-neon-primary)]/30">
                      signer
                    </span>
                  )}
                  {account.optional && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-[var(--color-surface)] text-[var(--color-text-dim)] border border-[var(--color-border)]">
                      optional
                    </span>
                  )}
                </div>
                {account.address ? (
                  /* Fixed address from IDL */
                  <FixedAddressDisplay
                    account={account}
                    value={accounts[account.name] || account.address}
                    onChange={(v) => updateAccount(account.name, v)}
                  />
                ) : account.pda && programPubkey ? (
                  <PdaAccountInput
                    account={account}
                    instruction={instruction}
                    idl={idl}
                    programId={programPubkey}
                    value={accounts[account.name] || ''}
                    onChange={(v) => updateAccount(account.name, v)}
                    argValues={args}
                    accountValues={accounts}
                  />
                ) : getWellKnownAddress(account.name) || isTokenProgram(account.name) ? (
                  <WellKnownAccountInput
                    account={account}
                    value={accounts[account.name] || ''}
                    onChange={(v) => updateAccount(account.name, v)}
                  />
                ) : (
                  <PubkeyInput
                    label={account.name}
                    value={accounts[account.name] || ''}
                    onChange={(v) => updateAccount(account.name, v)}
                    showWalletButton={account.signer}
                  />
                )}
                {account.docs && account.docs.length > 0 && (
                  <p className="text-[10px] sm:text-xs text-[var(--color-text-dim)] pl-1">
                    {account.docs.join(' ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Arguments Section */}
      {instruction.args.length > 0 && (
        <div className="space-y-3 sm:space-y-4">
          <div className="flex items-center gap-2">
            <VariableIcon className="h-4 w-4 text-emerald-400" />
            <h4 className="text-xs font-semibold text-[var(--color-text-secondary)] uppercase tracking-wider">
              Arguments
            </h4>
          </div>
          <div className="space-y-3 sm:space-y-4">
            {instruction.args.map((arg) => (
              <DynamicField
                key={arg.name}
                label={arg.name}
                type={arg.type}
                value={args[arg.name]}
                onChange={(v) => updateArg(arg.name, v)}
                typesMap={typesMap}
              />
            ))}
          </div>
        </div>
      )}

      {/* Submit Button */}
      <div className="pt-4 sm:pt-5 border-t border-[var(--color-border)]">
        <Button
          type="submit"
          isLoading={isLoading}
          disabled={!publicKey}
          className="w-full text-sm sm:text-base"
          glow={!!publicKey}
        >
          {!publicKey ? (
            <>
              <WalletIcon className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Connect Wallet to Execute</span>
              <span className="sm:hidden">Connect Wallet</span>
            </>
          ) : (
            <span>Execute</span>
          )}
        </Button>
      </div>

      {/* Result */}
      {result && (
        <div
          className={`p-3 sm:p-4 rounded-xl animate-slide-up ${
            result.status === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/30'
              : 'bg-[var(--color-error)]/10 border border-[var(--color-error)]/30'
          }`}
        >
          <div className="flex items-start gap-2 sm:gap-3">
            {result.status === 'success' ? (
              <div className="p-1 sm:p-1.5 rounded-lg bg-emerald-500/20 flex-shrink-0">
                <CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-400" />
              </div>
            ) : (
              <div className="p-1 sm:p-1.5 rounded-lg bg-[var(--color-error)]/20 flex-shrink-0">
                <XCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 text-[var(--color-error)]" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p
                className={`text-xs sm:text-sm font-medium ${
                  result.status === 'success' ? 'text-emerald-400' : 'text-[var(--color-error)]'
                }`}
              >
                {result.status === 'success' ? 'Transaction Successful' : 'Transaction Failed'}
              </p>
              {result.signature && (
                <a
                  href={getExplorerUrl(currentNetwork.id, result.signature)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] sm:text-xs text-[var(--color-neon-primary)] hover:text-[var(--color-neon-secondary)] flex items-center gap-1 mt-1.5 sm:mt-2 font-mono"
                >
                  <span className="truncate">{result.signature}</span>
                  <ArrowTopRightOnSquareIcon className="h-3 w-3 flex-shrink-0" />
                </a>
              )}
              {result.error && (
                <p className="text-[10px] sm:text-xs text-[var(--color-error)] mt-1.5 sm:mt-2 font-mono break-all">{result.error}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
