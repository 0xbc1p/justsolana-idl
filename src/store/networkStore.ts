import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { NetworkConfig } from '@/types/network';
import { DEFAULT_NETWORKS } from '@/config/networks';

interface NetworkState {
  currentNetwork: NetworkConfig;
  customNetworks: NetworkConfig[];

  setNetwork: (network: NetworkConfig) => void;
  addCustomNetwork: (name: string, endpoint: string) => void;
  removeCustomNetwork: (id: string) => void;
  getAllNetworks: () => NetworkConfig[];
}

export const useNetworkStore = create<NetworkState>()(
  persist(
    (set, get) => ({
      currentNetwork: DEFAULT_NETWORKS[1], // Default to devnet
      customNetworks: [],

      setNetwork: (network) => set({ currentNetwork: network }),

      addCustomNetwork: (name, endpoint) =>
        set((state) => ({
          customNetworks: [
            ...state.customNetworks,
            {
              id: `custom-${Date.now()}`,
              name,
              cluster: 'custom',
              endpoint,
              isCustom: true,
            },
          ],
        })),

      removeCustomNetwork: (id) =>
        set((state) => ({
          customNetworks: state.customNetworks.filter((n) => n.id !== id),
          currentNetwork:
            state.currentNetwork.id === id
              ? DEFAULT_NETWORKS[1]
              : state.currentNetwork,
        })),

      getAllNetworks: () => [...DEFAULT_NETWORKS, ...get().customNetworks],
    }),
    {
      name: 'justsolana-network',
    }
  )
);
