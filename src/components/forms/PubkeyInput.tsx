'use client';

import { useState, useEffect } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { Input } from '@/components/ui/Input';
import { WalletIcon, KeyIcon } from '@heroicons/react/24/outline';

interface Props {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  showWalletButton?: boolean;
  error?: string;
}

export function PubkeyInput({
  value,
  onChange,
  label,
  placeholder = 'Public key (base58)',
  showWalletButton = true,
  error: externalError,
}: Props) {
  const { publicKey } = useWallet();
  const [internalError, setInternalError] = useState<string | null>(null);

  useEffect(() => {
    if (value) {
      try {
        new PublicKey(value);
        setInternalError(null);
      } catch {
        setInternalError('Invalid public key');
      }
    } else {
      setInternalError(null);
    }
  }, [value]);

  const handleUseWallet = () => {
    if (publicKey) {
      onChange(publicKey.toBase58());
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="flex-1">
          <Input
            label={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            error={externalError || internalError || undefined}
            icon={<KeyIcon className="h-4 w-4" />}
          />
        </div>
        {showWalletButton && publicKey && (
          <button
            type="button"
            onClick={handleUseWallet}
            className="flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 text-[10px] sm:text-xs font-medium bg-[var(--color-surface)] hover:bg-[var(--color-elevated)] text-[var(--color-neon-primary)] rounded-lg border border-[var(--color-border)] hover:border-[var(--color-neon-primary)]/30 transition-all sm:mt-6 w-full sm:w-auto"
          >
            <WalletIcon className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Use </span>Wallet
          </button>
        )}
      </div>
    </div>
  );
}
