'use client';

import { useState } from 'react';
import { AnchorIdl } from '@/types/idl';
import { InstructionCard } from './InstructionCard';
import { useTransaction } from '@/hooks/useTransaction';
import { Input } from '@/components/ui/Input';
import { MagnifyingGlassIcon, CommandLineIcon } from '@heroicons/react/24/outline';

interface Props {
  idl: AnchorIdl;
  programAddress: string;
}

export function InstructionList({ idl, programAddress }: Props) {
  const [search, setSearch] = useState('');
  const { executeInstruction, isLoading } = useTransaction(idl, programAddress);

  const filteredInstructions = idl.instructions.filter((instruction) =>
    instruction.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Search */}
      <Input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search instructions..."
        icon={<MagnifyingGlassIcon className="h-4 w-4" />}
      />

      {/* Instructions */}
      <div className="space-y-3">
        {filteredInstructions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-[var(--color-text-dim)]">
            <CommandLineIcon className="h-10 w-10 mb-3 opacity-50" />
            <p className="text-sm">
              {search
                ? 'No instructions found matching your search'
                : 'No instructions in this program'}
            </p>
          </div>
        ) : (
          filteredInstructions.map((instruction) => (
            <InstructionCard
              key={instruction.name}
              instruction={instruction}
              idl={idl}
              programId={programAddress}
              types={idl.types}
              onExecute={executeInstruction}
              isLoading={isLoading}
            />
          ))
        )}
      </div>
    </div>
  );
}
