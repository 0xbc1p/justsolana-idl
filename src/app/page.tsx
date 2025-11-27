'use client';

import { useRouter } from 'next/navigation';
import { IdlLoader } from '@/components/idl/IdlLoader';
import { SavedProgramsSidebar } from '@/components/layout/SavedProgramsSidebar';
import { useProgramStore } from '@/store/programStore';
import { useSavedProgramsStore } from '@/store/savedProgramsStore';
import { useNetworkStore } from '@/store/networkStore';
import { AnchorIdl } from '@/types/idl';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import {
  DocumentTextIcon,
  BoltIcon,
  MagnifyingGlassIcon,
  CommandLineIcon,
  CubeTransparentIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';

export default function HomePage() {
  const router = useRouter();
  const { setIdl } = useProgramStore();
  const { saveProgram } = useSavedProgramsStore();
  const { currentNetwork } = useNetworkStore();

  const handleIdlLoaded = (idl: AnchorIdl, address: string) => {
    setIdl(idl, address);
    const name = idl.metadata?.name || `Program ${address.slice(0, 8)}`;
    saveProgram(name, address, currentNetwork.id, idl);
    router.push(`/program/${address}`);
  };

  const features = [
    {
      icon: DocumentTextIcon,
      title: 'Load IDL',
      description: 'Upload JSON, fetch from chain, or paste your Anchor IDL directly',
      color: 'from-cyan-500 to-blue-500',
    },
    {
      icon: BoltIcon,
      title: 'Execute',
      description: 'Call any instruction with auto-generated forms and type validation',
      color: 'from-amber-500 to-orange-500',
    },
    {
      icon: MagnifyingGlassIcon,
      title: 'Decode Accounts',
      description: 'View and decode account data with automatic PDA derivation',
      color: 'from-emerald-500 to-green-500',
    },
  ];

  return (
    <div className="flex min-h-[calc(100vh-57px)] sm:min-h-[calc(100vh-65px)]">
      <SavedProgramsSidebar />

      <div className="flex-1 p-4 sm:p-6 lg:p-8">
        <div className="max-w-3xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-8 sm:mb-12 animate-fade-in">
            {/* Decorative element */}
            <div className="relative inline-flex items-center justify-center mb-4 sm:mb-6">
              <div className="absolute w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full blur-2xl" />
              <div className="relative p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-[var(--color-border)]">
                <CommandLineIcon className="w-8 h-8 sm:w-10 sm:h-10 text-[var(--color-neon-primary)]" />
              </div>
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold text-[var(--color-text-primary)] mb-2 sm:mb-3 tracking-tight">
              Just<span className="gradient-text">Solana</span>IDL
            </h1>
            <p className="text-sm sm:text-lg text-[var(--color-text-secondary)] max-w-md mx-auto px-4 sm:px-0">
              Interact with Solana Anchor programs using IDL.
              <br className="hidden sm:block" />
              <span className="text-[var(--color-text-muted)]">
                {' '}Execute instructions, decode accounts, derive PDAs.
              </span>
            </p>
          </div>

          {/* IDL Loader Card */}
          <Card variant="neon" className="mb-6 sm:mb-10 animate-slide-up">
            <CardHeader className="p-4 sm:p-6">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="p-1.5 sm:p-2 rounded-lg bg-[var(--color-neon-primary)]/10">
                  <CubeTransparentIcon className="h-4 w-4 sm:h-5 sm:w-5 text-[var(--color-neon-primary)]" />
                </div>
                <div>
                  <CardTitle className="text-base sm:text-lg">Load Program IDL</CardTitle>
                  <CardDescription className="text-xs sm:text-sm">
                    Upload, fetch from chain, or paste your IDL
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
              <IdlLoader onIdlLoaded={handleIdlLoaded} />
            </CardContent>
          </Card>

          {/* Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 animate-slide-up stagger-2">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group relative p-4 sm:p-5 rounded-xl bg-[var(--color-surface)]/50 border border-[var(--color-border)] hover:border-[var(--color-border-subtle)] transition-all duration-300"
              >
                {/* Gradient background on hover */}
                <div
                  className={`absolute inset-0 rounded-xl bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}
                />

                <div className="relative flex sm:block items-center gap-3 sm:gap-0">
                  <div
                    className={`inline-flex p-2 sm:p-2.5 rounded-lg bg-gradient-to-br ${feature.color} sm:mb-4`}
                  >
                    <feature.icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm sm:text-base text-[var(--color-text-primary)] sm:mb-1.5">
                      {feature.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed hidden sm:block">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Terminal-style footer */}
          <div className="mt-8 sm:mt-12 p-3 sm:p-4 rounded-xl bg-[var(--color-deep)] border border-[var(--color-border)] font-mono text-xs sm:text-sm animate-slide-up stagger-3">
            <div className="flex items-center gap-2 text-[var(--color-text-dim)] mb-2">
              <div className="flex gap-1 sm:gap-1.5">
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-500/60" />
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-500/60" />
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-500/60" />
              </div>
              <span className="ml-1 sm:ml-2">terminal</span>
            </div>
            <div className="space-y-1">
              <p className="text-[var(--color-text-muted)] truncate">
                <span className="text-[var(--color-neon-primary)]">$</span> Supports Anchor 0.30+ and Legacy IDL
              </p>
              <p className="text-[var(--color-text-muted)]">
                <span className="text-[var(--color-neon-primary)]">$</span> Connected to{' '}
                <span className="text-[var(--color-neon-secondary)]">{currentNetwork.name}</span>
              </p>
              <p className="text-[var(--color-text-muted)] flex items-center gap-2">
                <span className="text-[var(--color-neon-primary)]">$</span>
                <ArrowPathIcon className="w-3 h-3 animate-spin" />
                <span>Ready for instructions...</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
