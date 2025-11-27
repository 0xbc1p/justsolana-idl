import { NetworkConfig } from '@/types/network';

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

export const EXPLORER_URLS: Record<string, string> = {
  'mainnet': 'https://explorer.solana.com',
  'devnet': 'https://explorer.solana.com?cluster=devnet',
};

export function getExplorerUrl(networkId: string, signature: string): string {
  const baseUrl = EXPLORER_URLS[networkId] || EXPLORER_URLS['devnet'];
  return `${baseUrl}/tx/${signature}`;
}

export function getAccountExplorerUrl(networkId: string, address: string): string {
  const baseUrl = EXPLORER_URLS[networkId] || EXPLORER_URLS['devnet'];
  return `${baseUrl}/address/${address}`;
}
