'use client';

import Link from 'next/link';
import { WalletButton } from '@/components/wallet/WalletButton';
import { NetworkSelector } from '@/components/network/NetworkSelector';

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Gradient line at top */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--color-neon-primary)]/50 to-transparent" />

      <div className="glass-strong border-b border-[var(--color-border)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 sm:gap-3 group">
              {/* Animated Logo Icon */}
              <div className="relative">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 group-hover:shadow-cyan-500/40 transition-shadow duration-300">
                  {/* Terminal bracket icon */}
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                {/* Glow effect on hover */}
                <div className="absolute inset-0 rounded-xl bg-cyan-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              {/* Brand text */}
              <div className="flex flex-col">
                <span className="font-semibold text-[var(--color-text-primary)] tracking-tight text-base sm:text-lg leading-none">
                  Just<span className="gradient-text">Solana</span><span className="hidden xs:inline">IDL</span>
                </span>
                <span className="text-[9px] sm:text-[10px] text-[var(--color-text-dim)] font-mono tracking-wider mt-0.5 hidden sm:block">
                  IDL EXPLORER
                </span>
              </div>
            </Link>

            {/* Right side controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Network Selector */}
              <NetworkSelector />

              {/* Divider - hidden on mobile */}
              <div className="hidden sm:block h-8 w-px bg-[var(--color-border)]" />

              {/* Wallet Button */}
              <WalletButton />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
