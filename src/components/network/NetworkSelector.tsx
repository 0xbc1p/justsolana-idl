'use client';

import { Fragment, useState } from 'react';
import { Listbox, Transition } from '@headlessui/react';
import { ChevronUpDownIcon, CheckIcon, PlusIcon, TrashIcon, GlobeAltIcon } from '@heroicons/react/24/outline';
import { useNetworkStore } from '@/store/networkStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function NetworkSelector() {
  const { currentNetwork, setNetwork, getAllNetworks, addCustomNetwork, removeCustomNetwork } =
    useNetworkStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEndpoint, setNewEndpoint] = useState('');

  const networks = getAllNetworks();

  const handleAddNetwork = () => {
    if (newName && newEndpoint) {
      addCustomNetwork(newName, newEndpoint);
      setNewName('');
      setNewEndpoint('');
      setShowAddModal(false);
    }
  };

  const getNetworkColor = (cluster: string) => {
    switch (cluster) {
      case 'mainnet-beta':
        return 'bg-emerald-500';
      case 'devnet':
        return 'bg-amber-500';
      default:
        return 'bg-cyan-500';
    }
  };

  const getNetworkRing = (cluster: string) => {
    switch (cluster) {
      case 'mainnet-beta':
        return 'ring-emerald-500/30';
      case 'devnet':
        return 'ring-amber-500/30';
      default:
        return 'ring-cyan-500/30';
    }
  };

  return (
    <div className="relative">
      <Listbox value={currentNetwork} onChange={setNetwork}>
        <div className="relative">
          <Listbox.Button className="relative flex items-center gap-1.5 sm:gap-2.5 cursor-pointer rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] py-1.5 sm:py-2 pl-2 sm:pl-3 pr-7 sm:pr-9 text-xs sm:text-sm text-[var(--color-text-primary)] hover:border-[var(--color-border-subtle)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-neon-primary)]">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className={`flex h-2 w-2`}>
                <span className={`animate-ping absolute h-2 w-2 rounded-full ${getNetworkColor(currentNetwork.cluster)} opacity-75`}></span>
                <span className={`relative rounded-full h-2 w-2 ${getNetworkColor(currentNetwork.cluster)}`}></span>
              </span>
              <span className="font-medium hidden sm:inline">{currentNetwork.name}</span>
              <span className="font-medium sm:hidden">{currentNetwork.name.slice(0, 3)}</span>
            </div>
            <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-1.5 sm:pr-2">
              <ChevronUpDownIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[var(--color-text-muted)]" />
            </span>
          </Listbox.Button>

          <Transition
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Listbox.Options className="absolute z-50 mt-2 w-56 overflow-hidden rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] shadow-xl shadow-black/20 focus:outline-none">
              <div className="p-1">
                {networks.map((network) => (
                  <Listbox.Option
                    key={network.id}
                    value={network}
                    className={({ active }) =>
                      `relative cursor-pointer select-none rounded-lg py-2.5 pl-10 pr-4 transition-colors ${
                        active
                          ? 'bg-[var(--color-neon-primary)]/10 text-[var(--color-text-primary)]'
                          : 'text-[var(--color-text-secondary)]'
                      }`
                    }
                  >
                    {({ selected, active }) => (
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2.5">
                          <span
                            className={`h-2 w-2 rounded-full ${getNetworkColor(network.cluster)} ${
                              active ? `ring-4 ${getNetworkRing(network.cluster)}` : ''
                            }`}
                          />
                          <span className={selected ? 'font-medium' : ''}>{network.name}</span>
                        </span>
                        {selected && (
                          <CheckIcon className="h-4 w-4 text-[var(--color-neon-primary)] absolute left-3" />
                        )}
                        {network.isCustom && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeCustomNetwork(network.id);
                            }}
                            className="text-[var(--color-text-muted)] hover:text-[var(--color-error)] transition-colors"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </Listbox.Option>
                ))}
              </div>

              <div className="border-t border-[var(--color-border)] p-1">
                <button
                  onClick={() => setShowAddModal(true)}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-elevated)] transition-colors"
                >
                  <PlusIcon className="h-4 w-4" />
                  <span>Add Custom RPC</span>
                </button>
              </div>
            </Listbox.Options>
          </Transition>
        </div>
      </Listbox>

      {/* Add Custom Network Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowAddModal(false)}
          />

          {/* Modal */}
          <div className="relative bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl animate-slide-up">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-[var(--color-neon-primary)]/10">
                <GlobeAltIcon className="h-5 w-5 text-[var(--color-neon-primary)]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">
                  Add Custom RPC
                </h3>
                <p className="text-sm text-[var(--color-text-muted)]">
                  Connect to a custom Solana endpoint
                </p>
              </div>
            </div>

            {/* Form */}
            <div className="space-y-4">
              <Input
                label="Network Name"
                placeholder="My Custom Network"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <Input
                label="RPC Endpoint"
                placeholder="https://api.custom-rpc.com"
                value={newEndpoint}
                onChange={(e) => setNewEndpoint(e.target.value)}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <Button
                variant="ghost"
                className="flex-1"
                onClick={() => setShowAddModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleAddNetwork}
                disabled={!newName || !newEndpoint}
              >
                Add Network
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
