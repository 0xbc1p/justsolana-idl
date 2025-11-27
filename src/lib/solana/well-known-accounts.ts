import { PublicKey } from '@solana/web3.js';

// Well-known Solana program addresses
export const WELL_KNOWN_ACCOUNTS: Record<string, string> = {
  // System Programs
  system_program: '11111111111111111111111111111111',
  systemProgram: '11111111111111111111111111111111',

  // Sysvar Accounts
  rent: 'SysvarRent111111111111111111111111111111111',
  sysvar_rent: 'SysvarRent111111111111111111111111111111111',
  rentSysvar: 'SysvarRent111111111111111111111111111111111',

  clock: 'SysvarC1ock11111111111111111111111111111111',
  sysvar_clock: 'SysvarC1ock11111111111111111111111111111111',
  clockSysvar: 'SysvarC1ock11111111111111111111111111111111',

  slot_hashes: 'SysvarS1otHashes111111111111111111111111111',
  sysvar_slot_hashes: 'SysvarS1otHashes111111111111111111111111111',
  slotHashes: 'SysvarS1otHashes111111111111111111111111111',

  slot_history: 'SysvarS1otHistory11111111111111111111111111',
  sysvar_slot_history: 'SysvarS1otHistory11111111111111111111111111',
  slotHistory: 'SysvarS1otHistory11111111111111111111111111',

  stake_history: 'SysvarStakeHistory1111111111111111111111111',
  sysvar_stake_history: 'SysvarStakeHistory1111111111111111111111111',
  stakeHistory: 'SysvarStakeHistory1111111111111111111111111',

  instructions: 'Sysvar1nstructions1111111111111111111111111',
  sysvar_instructions: 'Sysvar1nstructions1111111111111111111111111',
  instructionsSysvar: 'Sysvar1nstructions1111111111111111111111111',

  recent_blockhashes: 'SysvarRecentB1telecepter111111111111111111',
  sysvar_recent_blockhashes: 'SysvarRecentB1telecepter111111111111111111',
  recentBlockhashes: 'SysvarRecentB1telecepter111111111111111111',

  epoch_schedule: 'SysvarEpochSchewordle111111111111111111111',
  sysvar_epoch_schedule: 'SysvarEpochSchewordle111111111111111111111',
  epochSchedule: 'SysvarEpochSchewordle111111111111111111111',

  fees: 'SysvarFees111111111111111111111111111111111',
  sysvar_fees: 'SysvarFees111111111111111111111111111111111',

  // Associated Token Program
  associated_token_program: 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL',
  associatedTokenProgram: 'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL',

  // Metaplex
  metadata_program: 'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s',
  metadataProgram: 'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s',
  token_metadata_program: 'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s',
  tokenMetadataProgram: 'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s',

  // Compute Budget
  compute_budget: 'ComputeBudget111111111111111111111111111111',
  computeBudget: 'ComputeBudget111111111111111111111111111111',
  compute_budget_program: 'ComputeBudget111111111111111111111111111111',
  computeBudgetProgram: 'ComputeBudget111111111111111111111111111111',

  // Address Lookup Table
  address_lookup_table: 'AddressLookupTab1e1111111111111111111111111',
  addressLookupTable: 'AddressLookupTab1e1111111111111111111111111',
  address_lookup_table_program: 'AddressLookupTab1e1111111111111111111111111',
  addressLookupTableProgram: 'AddressLookupTab1e1111111111111111111111111',

  // BPF Loader
  bpf_loader: 'BPFLoader2111111111111111111111111111111111',
  bpfLoader: 'BPFLoader2111111111111111111111111111111111',
  bpf_loader_upgradeable: 'BPFLoaderUpgradeab1e11111111111111111111111',
  bpfLoaderUpgradeable: 'BPFLoaderUpgradeab1e11111111111111111111111',

  // Stake & Vote
  stake_program: 'Stake11111111111111111111111111111111111111',
  stakeProgram: 'Stake11111111111111111111111111111111111111',
  vote_program: 'Vote111111111111111111111111111111111111111',
  voteProgram: 'Vote111111111111111111111111111111111111111',

  // Config
  config_program: 'Config1111111111111111111111111111111111111',
  configProgram: 'Config1111111111111111111111111111111111111',

  // Ed25519 & Secp256k1
  ed25519_program: 'Ed25519SigVerify111111111111111111111111111',
  ed25519Program: 'Ed25519SigVerify111111111111111111111111111',
  secp256k1_program: 'KeccakSecp256k11111111111111111111111111111',
  secp256k1Program: 'KeccakSecp256k11111111111111111111111111111',

  // Memo
  memo_program: 'MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr',
  memoProgram: 'MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr',
  memo_program_v1: 'Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo',
  memoProgramV1: 'Memo1UhkJRfHyvLMcVucJwxXeuD728EqVDDwQDxFMNo',

  // Name Service
  name_service: 'namesLPneVptA9Z5rqUDD9tMTWEJwofgaYwp8cawRkX',
  nameService: 'namesLPneVptA9Z5rqUDD9tMTWEJwofgaYwp8cawRkX',

  // Pyth
  pyth: 'FsJ3A3u2vn5cTVofAjvy6y5kwABJAqYWpe4975bi2epH',
  pythProgram: 'FsJ3A3u2vn5cTVofAjvy6y5kwABJAqYWpe4975bi2epH',
};

// Token programs - require user selection
export const TOKEN_PROGRAMS = {
  standard: {
    name: 'Token Program',
    address: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
  },
  token2022: {
    name: 'Token 2022',
    address: 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb',
  },
};

// Names that indicate token program (for detection)
export const TOKEN_PROGRAM_NAMES = [
  'token_program',
  'tokenProgram',
  'token_program_id',
  'tokenProgramId',
];

/**
 * Check if account name is a well-known account
 */
export function isWellKnownAccount(accountName: string): boolean {
  const normalized = accountName.toLowerCase().replace(/[_-]/g, '');
  return Object.keys(WELL_KNOWN_ACCOUNTS).some(
    (key) => key.toLowerCase().replace(/[_-]/g, '') === normalized
  );
}

/**
 * Get well-known account address by name
 */
export function getWellKnownAddress(accountName: string): string | null {
  // Direct match
  if (WELL_KNOWN_ACCOUNTS[accountName]) {
    return WELL_KNOWN_ACCOUNTS[accountName];
  }

  // Normalized match
  const normalized = accountName.toLowerCase().replace(/[_-]/g, '');
  for (const [key, value] of Object.entries(WELL_KNOWN_ACCOUNTS)) {
    if (key.toLowerCase().replace(/[_-]/g, '') === normalized) {
      return value;
    }
  }

  return null;
}

/**
 * Check if account name is a token program
 */
export function isTokenProgram(accountName: string): boolean {
  const normalized = accountName.toLowerCase().replace(/[_-]/g, '');
  return TOKEN_PROGRAM_NAMES.some(
    (name) => name.toLowerCase().replace(/[_-]/g, '') === normalized
  );
}

/**
 * Get display name for well-known account
 */
export function getWellKnownDisplayName(accountName: string): string | null {
  const address = getWellKnownAddress(accountName);
  if (!address) return null;

  // Map addresses to friendly names
  const displayNames: Record<string, string> = {
    '11111111111111111111111111111111': 'System Program',
    'SysvarRent111111111111111111111111111111111': 'Rent Sysvar',
    'SysvarC1ock11111111111111111111111111111111': 'Clock Sysvar',
    'ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL': 'Associated Token Program',
    'metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s': 'Token Metadata Program',
    'ComputeBudget111111111111111111111111111111': 'Compute Budget Program',
    'Sysvar1nstructions1111111111111111111111111': 'Instructions Sysvar',
  };

  return displayNames[address] || null;
}
