'use client';

import { useState } from 'react';
import { MagnifyingGlassIcon, GlobeAltIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { fetchIdlFromChain, isValidProgramId } from '@/lib/anchor/idl-fetcher';
import { useNetworkStore } from '@/store/networkStore';
import { AnchorIdl } from '@/types/idl';

interface Props {
  onIdlLoaded: (idl: AnchorIdl, address: string) => void;
}

export function IdlFetcher({ onIdlLoaded }: Props) {
  const [address, setAddress] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { currentNetwork } = useNetworkStore();

  const handleFetch = async () => {
    setError(null);

    if (!address.trim()) {
      setError('Please enter a program address');
      return;
    }

    if (!isValidProgramId(address.trim())) {
      setError('Invalid program address');
      return;
    }

    setIsLoading(true);

    try {
      const idl = await fetchIdlFromChain(address.trim(), currentNetwork.endpoint);

      if (!idl) {
        setError(
          'No IDL found for this program. The program may not have an IDL published on-chain.'
        );
        return;
      }

      onIdlLoaded(idl, address.trim());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch IDL');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
        <div className="flex-1">
          <Input
            placeholder="Program Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleFetch()}
            icon={<MagnifyingGlassIcon className="h-4 w-4" />}
          />
        </div>
        <Button onClick={handleFetch} isLoading={isLoading} className="w-full sm:w-auto">
          <span className="sm:hidden">Fetch</span>
          <span className="hidden sm:inline">Fetch IDL</span>
        </Button>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-[var(--color-text-dim)]">
        <GlobeAltIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
        <span>Fetching from:</span>
        <span className="font-mono text-[var(--color-neon-secondary)]">{currentNetwork.name}</span>
      </div>

      {error && (
        <div className="p-2.5 sm:p-3 rounded-lg bg-[var(--color-error)]/10 border border-[var(--color-error)]/20 animate-slide-up">
          <p className="text-xs sm:text-sm text-[var(--color-error)] flex items-center gap-2">
            <ExclamationCircleIcon className="w-4 h-4 flex-shrink-0" />
            {error}
          </p>
        </div>
      )}
    </div>
  );
}
