'use client';

import { useState } from 'react';
import { Disclosure, Transition } from '@headlessui/react';
import { ChevronDownIcon, CommandLineIcon, UserIcon, PencilSquareIcon, CubeIcon } from '@heroicons/react/24/outline';
import { IdlInstruction, IdlTypeDef, AnchorIdl } from '@/types/idl';
import { InstructionForm } from './InstructionForm';
import { TransactionResult } from '@/types/program';
import { flattenAccounts } from '@/lib/anchor/idl-parser';

interface Props {
  instruction: IdlInstruction;
  idl: AnchorIdl;
  programId: string;
  types?: IdlTypeDef[];
  onExecute: (
    instructionName: string,
    accounts: Record<string, string>,
    args: Record<string, unknown>
  ) => Promise<TransactionResult>;
  isLoading: boolean;
}

export function InstructionCard({ instruction, idl, programId, types, onExecute, isLoading }: Props) {
  const accounts = flattenAccounts(instruction.accounts);
  const signerCount = accounts.filter((a) => a.signer).length;
  const writableCount = accounts.filter((a) => a.writable).length;

  const handleExecute = async (
    accountsData: Record<string, string>,
    args: Record<string, unknown>
  ) => {
    return onExecute(instruction.name, accountsData, args);
  };

  return (
    <Disclosure>
      {({ open }) => (
        <div className={`
          border rounded-xl overflow-hidden transition-all duration-200
          ${open
            ? 'border-[var(--color-neon-primary)]/30 shadow-lg shadow-[var(--color-neon-primary)]/5'
            : 'border-[var(--color-border)] hover:border-[var(--color-border-subtle)]'
          }
        `}>
          <Disclosure.Button className={`
            w-full px-3 sm:px-4 py-3 sm:py-3.5 flex items-center justify-between transition-colors
            ${open
              ? 'bg-[var(--color-surface)]'
              : 'bg-[var(--color-surface)]/50 hover:bg-[var(--color-surface)]'
            }
          `}>
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              <div className={`
                p-1.5 sm:p-2 rounded-lg transition-colors flex-shrink-0
                ${open
                  ? 'bg-[var(--color-neon-primary)]/20'
                  : 'bg-[var(--color-elevated)]'
                }
              `}>
                <CommandLineIcon className={`
                  h-4 w-4 transition-colors
                  ${open ? 'text-[var(--color-neon-primary)]' : 'text-[var(--color-text-muted)]'}
                `} />
              </div>
              <div className="text-left min-w-0 flex-1">
                <h3 className={`
                  font-medium font-mono text-xs sm:text-sm transition-colors truncate
                  ${open ? 'text-[var(--color-neon-primary)]' : 'text-[var(--color-text-primary)]'}
                `}>
                  {instruction.name}
                </h3>
                <div className="flex items-center gap-1.5 sm:gap-2 mt-1 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-[10px] text-[var(--color-text-dim)]">
                    <CubeIcon className="h-3 w-3" />
                    <span className="hidden xs:inline">{accounts.length} accounts</span>
                    <span className="xs:hidden">{accounts.length}</span>
                  </span>
                  {signerCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-[var(--color-neon-primary)]">
                      <UserIcon className="h-3 w-3" />
                      <span className="hidden xs:inline">{signerCount} signer{signerCount > 1 ? 's' : ''}</span>
                      <span className="xs:hidden">{signerCount}</span>
                    </span>
                  )}
                  {writableCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-amber-400">
                      <PencilSquareIcon className="h-3 w-3" />
                      <span className="hidden xs:inline">{writableCount} writable</span>
                      <span className="xs:hidden">{writableCount}</span>
                    </span>
                  )}
                  {instruction.args.length > 0 && (
                    <span className="text-[10px] text-[var(--color-text-dim)]">
                      <span className="hidden xs:inline">{instruction.args.length} arg{instruction.args.length > 1 ? 's' : ''}</span>
                      <span className="xs:hidden">{instruction.args.length} args</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
            <ChevronDownIcon
              className={`h-4 w-4 sm:h-5 sm:w-5 text-[var(--color-text-dim)] transition-transform duration-200 flex-shrink-0 ml-2 ${
                open ? 'rotate-180' : ''
              }`}
            />
          </Disclosure.Button>

          <Transition
            enter="transition duration-150 ease-out"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition duration-100 ease-out"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Disclosure.Panel className="px-3 sm:px-4 py-4 sm:py-5 bg-[var(--color-deep)]/50 border-t border-[var(--color-border)]">
              {instruction.docs && instruction.docs.length > 0 && (
                <div className="mb-4 sm:mb-5 p-2.5 sm:p-3 rounded-lg bg-[var(--color-surface)]/50 border border-[var(--color-border)]">
                  <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed">
                    {instruction.docs.join(' ')}
                  </p>
                </div>
              )}
              <InstructionForm
                instruction={instruction}
                idl={idl}
                programId={programId}
                types={types}
                onExecute={handleExecute}
                isLoading={isLoading}
              />
            </Disclosure.Panel>
          </Transition>
        </div>
      )}
    </Disclosure>
  );
}
