'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSavedProgramsStore } from '@/store/savedProgramsStore';
import { useNetworkStore } from '@/store/networkStore';
import { TrashIcon, CubeIcon, FolderIcon } from '@heroicons/react/24/outline';

export function SavedProgramsSidebar() {
  const pathname = usePathname();
  const { programs, removeProgram } = useSavedProgramsStore();
  const { currentNetwork } = useNetworkStore();

  const filteredPrograms = useMemo(
    () =>
      programs
        .filter((p) => p.networkId === currentNetwork.id)
        .sort((a, b) => (b.lastUsedAt || b.savedAt) - (a.lastUsedAt || a.savedAt)),
    [programs, currentNetwork.id]
  );

  if (filteredPrograms.length === 0) {
    return null;
  }

  return (
    <div className="hidden lg:flex w-64 border-r border-[var(--color-border)] bg-[var(--color-abyss)]/50 flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2">
          <FolderIcon className="h-4 w-4 text-[var(--color-neon-primary)]" />
          <h3 className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
            Saved Programs
          </h3>
        </div>
        <p className="text-[10px] text-[var(--color-text-dim)] mt-1 font-mono">
          {currentNetwork.name} • {filteredPrograms.length} program{filteredPrograms.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Program List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
        {filteredPrograms.map((program) => {
          const isActive = pathname === `/program/${program.address}`;

          return (
            <div
              key={program.id}
              className={`
                group relative rounded-lg transition-all duration-200
                ${isActive
                  ? 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-[var(--color-neon-primary)]/30'
                  : 'hover:bg-[var(--color-surface)] border border-transparent'
                }
              `}
            >
              <Link href={`/program/${program.address}`} className="block p-3">
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className={`
                    p-1.5 rounded-md transition-colors
                    ${isActive
                      ? 'bg-[var(--color-neon-primary)]/20'
                      : 'bg-[var(--color-surface)] group-hover:bg-[var(--color-elevated)]'
                    }
                  `}>
                    <CubeIcon className={`
                      h-4 w-4 transition-colors
                      ${isActive ? 'text-[var(--color-neon-primary)]' : 'text-[var(--color-text-muted)]'}
                    `} />
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <p className={`
                      text-sm font-medium truncate transition-colors
                      ${isActive ? 'text-[var(--color-neon-primary)]' : 'text-[var(--color-text-primary)]'}
                    `}>
                      {program.name}
                    </p>
                    <p className="text-[10px] text-[var(--color-text-dim)] font-mono truncate mt-0.5">
                      {program.address.slice(0, 8)}...{program.address.slice(-4)}
                    </p>
                  </div>
                </div>
              </Link>

              {/* Delete button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  removeProgram(program.id);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[var(--color-text-dim)] hover:text-[var(--color-error)] hover:bg-[var(--color-error)]/10 opacity-0 group-hover:opacity-100 transition-all"
              >
                <TrashIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer gradient fade */}
      <div className="h-4 bg-gradient-to-t from-[var(--color-abyss)] to-transparent pointer-events-none" />
    </div>
  );
}
