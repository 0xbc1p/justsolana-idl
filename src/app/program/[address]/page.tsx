'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useProgramStore } from '@/store/programStore';
import { useSavedProgramsStore } from '@/store/savedProgramsStore';
import { useNetworkStore } from '@/store/networkStore';
import { InstructionList } from '@/components/program/InstructionList';
import { AccountViewer } from '@/components/accounts/AccountViewer';
import { PdaAccountViewer } from '@/components/accounts/PdaAccountViewer';
import { SavedProgramsSidebar } from '@/components/layout/SavedProgramsSidebar';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { getAccountExplorerUrl } from '@/config/networks';
import {
  ArrowTopRightOnSquareIcon,
  ArrowLeftIcon,
  DocumentDuplicateIcon,
  CubeTransparentIcon,
  BoltIcon,
  CircleStackIcon,
  MagnifyingGlassIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function ProgramPage() {
  const params = useParams();
  const router = useRouter();
  const address = params.address as string;

  const { idl, programAddress, setIdl } = useProgramStore();
  const { getProgramByAddress, updateLastUsed } = useSavedProgramsStore();
  const { currentNetwork } = useNetworkStore();
  const [isLoading, setIsLoading] = useState(true);

  // Try to load from saved programs if not in store
  useEffect(() => {
    if (!idl || programAddress !== address) {
      const savedProgram = getProgramByAddress(address, currentNetwork.id);
      if (savedProgram) {
        setIdl(savedProgram.idl, savedProgram.address);
        updateLastUsed(savedProgram.id);
      }
    }
    setIsLoading(false);
  }, [address, idl, programAddress, currentNetwork.id, getProgramByAddress, setIdl, updateLastUsed]);

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    toast.success('Address copied!');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-2 border-[var(--color-border)]" />
          <div className="absolute inset-0 w-12 h-12 rounded-full border-2 border-transparent border-t-[var(--color-neon-primary)] animate-spin" />
        </div>
      </div>
    );
  }

  if (!idl) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center animate-fade-in">
          <div className="inline-flex p-4 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] mb-6">
            <ExclamationTriangleIcon className="w-10 h-10 text-[var(--color-warning)]" />
          </div>
          <h2 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">
            Program Not Found
          </h2>
          <p className="text-[var(--color-text-muted)] mb-6">
            No IDL loaded for this program address on{' '}
            <span className="text-[var(--color-neon-secondary)] font-mono">{currentNetwork.name}</span>
          </p>
          <Button onClick={() => router.push('/')}>
            <ArrowLeftIcon className="h-4 w-4 mr-2" />
            Load IDL
          </Button>
        </div>
      </div>
    );
  }

  const tabs = [
    {
      label: 'Instructions',
      badge: idl.instructions.length,
      icon: <BoltIcon className="w-4 h-4" />,
      content: <InstructionList idl={idl} programAddress={address} />,
    },
    {
      label: 'PDA Accounts',
      icon: <CircleStackIcon className="w-4 h-4" />,
      content: <PdaAccountViewer idl={idl} programAddress={address} />,
    },
    {
      label: 'Manual Lookup',
      icon: <MagnifyingGlassIcon className="w-4 h-4" />,
      content: <AccountViewer idl={idl} />,
    },
  ];

  return (
    <div className="flex min-h-[calc(100vh-57px)] sm:min-h-[calc(100vh-65px)]">
      <SavedProgramsSidebar />

      <div className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Program Header */}
          <div className="mb-6 sm:mb-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
              <div className="flex items-start gap-3 sm:gap-4">
                {/* Program Icon */}
                <div className="relative flex-shrink-0">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/30 to-blue-500/30 rounded-lg sm:rounded-xl blur-lg" />
                  <div className="relative p-2 sm:p-3 rounded-lg sm:rounded-xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-[var(--color-neon-primary)]/30">
                    <CubeTransparentIcon className="w-6 h-6 sm:w-8 sm:h-8 text-[var(--color-neon-primary)]" />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <h1 className="text-lg sm:text-2xl font-bold text-[var(--color-text-primary)] truncate">
                    {idl.metadata?.name || 'Unnamed Program'}
                  </h1>
                  {idl.metadata?.version && (
                    <span className="inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-md bg-[var(--color-surface)] border border-[var(--color-border)] text-[10px] sm:text-xs text-[var(--color-text-muted)] font-mono mt-1">
                      v{idl.metadata.version}
                    </span>
                  )}
                </div>
              </div>

              <a
                href={getAccountExplorerUrl(currentNetwork.id, address)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm text-[var(--color-neon-primary)] hover:bg-[var(--color-neon-primary)]/10 transition-colors border border-[var(--color-border)] sm:border-0"
              >
                Explorer
                <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </a>
            </div>

            {/* Address */}
            <div className="flex items-center gap-2 mt-3 sm:mt-4 overflow-x-auto">
              <div className="flex items-center gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[var(--color-deep)] border border-[var(--color-border)] min-w-0">
                <code className="text-[10px] sm:text-sm text-[var(--color-text-secondary)] font-mono truncate">
                  {address}
                </code>
                <button
                  onClick={copyAddress}
                  className="p-1 rounded hover:bg-[var(--color-surface)] text-[var(--color-text-dim)] hover:text-[var(--color-neon-primary)] transition-colors flex-shrink-0"
                >
                  <DocumentDuplicateIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
              </div>
            </div>

            {idl.metadata?.description && (
              <p className="text-xs sm:text-base text-[var(--color-text-muted)] mt-3 sm:mt-4 leading-relaxed">
                {idl.metadata.description}
              </p>
            )}

            {/* Stats */}
            <div className="flex flex-wrap gap-2 sm:gap-3 mt-4 sm:mt-5">
              <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[var(--color-surface)]/50 border border-[var(--color-border)]">
                <BoltIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[var(--color-neon-primary)]" />
                <span className="text-xs sm:text-sm text-[var(--color-text-muted)] hidden xs:inline">Instructions</span>
                <span className="text-xs sm:text-sm text-[var(--color-text-primary)] font-semibold">
                  {idl.instructions.length}
                </span>
              </div>
              {idl.accounts && (
                <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[var(--color-surface)]/50 border border-[var(--color-border)]">
                  <CircleStackIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400" />
                  <span className="text-xs sm:text-sm text-[var(--color-text-muted)] hidden xs:inline">Accounts</span>
                  <span className="text-xs sm:text-sm text-[var(--color-text-primary)] font-semibold">
                    {idl.accounts.length}
                  </span>
                </div>
              )}
              {idl.types && (
                <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[var(--color-surface)]/50 border border-[var(--color-border)]">
                  <CubeTransparentIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-amber-400" />
                  <span className="text-xs sm:text-sm text-[var(--color-text-muted)] hidden xs:inline">Types</span>
                  <span className="text-xs sm:text-sm text-[var(--color-text-primary)] font-semibold">
                    {idl.types.length}
                  </span>
                </div>
              )}
              {idl.errors && (
                <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg bg-[var(--color-surface)]/50 border border-[var(--color-border)]">
                  <ExclamationTriangleIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-red-400" />
                  <span className="text-xs sm:text-sm text-[var(--color-text-muted)] hidden xs:inline">Errors</span>
                  <span className="text-xs sm:text-sm text-[var(--color-text-primary)] font-semibold">
                    {idl.errors.length}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="animate-slide-up">
            <Tabs items={tabs} />
          </div>
        </div>
      </div>
    </div>
  );
}
