'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { WalletIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';

export function WalletButton() {
  const { publicKey, disconnect, connecting, connected } = useWallet();
  const { setVisible } = useWalletModal();

  const handleClick = () => {
    if (publicKey) {
      disconnect();
    } else {
      setVisible(true);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  };

  if (connecting) {
    return (
      <button
        disabled
        className="flex items-center gap-2 px-2.5 sm:px-4 py-2 rounded-lg font-medium bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)]"
      >
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
        <span className="hidden sm:inline">Connecting...</span>
      </button>
    );
  }

  if (connected && publicKey) {
    return (
      <button
        onClick={handleClick}
        className="group flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg font-medium transition-all duration-200 bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-error)]/50 text-[var(--color-text-primary)]"
      >
        {/* Avatar/Indicator */}
        <div className="relative">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
            <span className="text-[10px] font-bold text-white">
              {publicKey.toBase58().slice(0, 2).toUpperCase()}
            </span>
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-emerald-500 rounded-full border-2 border-[var(--color-surface)]" />
        </div>

        {/* Address - shorter on mobile */}
        <span className="font-mono text-xs sm:text-sm hidden xs:inline">{formatAddress(publicKey.toBase58())}</span>

        {/* Disconnect icon on hover */}
        <ArrowRightOnRectangleIcon className="h-4 w-4 text-[var(--color-text-muted)] group-hover:text-[var(--color-error)] transition-colors" />
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg font-medium transition-all duration-200 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40"
    >
      <WalletIcon className="h-4 w-4" />
      <span className="hidden sm:inline">Connect Wallet</span>
      <span className="sm:hidden text-xs">Connect</span>
    </button>
  );
}
