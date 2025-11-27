import type { AnchorIdl } from './idl';

export interface SavedProgram {
  id: string;
  name: string;
  address: string;
  networkId: string;
  idl: AnchorIdl;
  savedAt: number;
  lastUsedAt?: number;
}

export interface InstructionFormData {
  accounts: Record<string, string>;
  args: Record<string, unknown>;
}

export interface DecodedAccountData {
  accountType: string;
  data: Record<string, unknown>;
  lamports: number;
  owner: string;
}

export interface TransactionResult {
  signature: string;
  status: 'success' | 'error';
  error?: string;
  slot?: number;
}
