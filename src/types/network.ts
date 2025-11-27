export type NetworkCluster = 'mainnet-beta' | 'devnet' | 'testnet' | 'custom';

export interface NetworkConfig {
  id: string;
  name: string;
  cluster: NetworkCluster;
  endpoint: string;
  isCustom: boolean;
}

export const DEFAULT_NETWORKS: NetworkConfig[] = [
  {
    id: 'mainnet',
    name: 'Mainnet',
    cluster: 'mainnet-beta',
    endpoint: 'https://api.mainnet-beta.solana.com',
    isCustom: false,
  },
  {
    id: 'devnet',
    name: 'Devnet',
    cluster: 'devnet',
    endpoint: 'https://api.devnet.solana.com',
    isCustom: false,
  },
];
