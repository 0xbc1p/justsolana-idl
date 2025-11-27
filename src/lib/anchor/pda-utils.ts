import { PublicKey } from '@solana/web3.js';
import { IdlSeed, IdlType, IdlField, AnchorIdl, IdlInstruction } from '@/types/idl';

export interface PdaSeedConfig {
  kind: 'const' | 'arg' | 'account';
  name?: string;
  value?: number[]; // For const seeds
  type?: IdlType; // For arg/account seeds
  path?: string;
  displayType?: string; // Human-readable type for UI
}

export interface DerivedPda {
  address: PublicKey;
  bump: number;
}

/**
 * Parse seeds from IDL to get seed configuration
 * @param seeds - The PDA seeds from IDL
 * @param instruction - Optional instruction to get arg types from
 * @param idl - Optional IDL for looking up account types
 */
export function parsePdaSeeds(
  seeds: IdlSeed[],
  instruction?: IdlInstruction,
  idl?: AnchorIdl
): PdaSeedConfig[] {
  return seeds.map((seed, index) => {
    if (seed.kind === 'const') {
      return {
        kind: 'const',
        value: seed.value,
        name: `seed_${index}`,
      };
    }

    if (seed.kind === 'arg') {
      // Try to find arg type from instruction (with IDL for nested paths)
      const argType = findArgType(seed.path, instruction, idl);
      const type = argType || guessTypeFromPath(seed.path);
      return {
        kind: 'arg',
        name: seed.path,
        path: seed.path,
        type,
        displayType: getDisplayType(type),
      };
    }

    if (seed.kind === 'account') {
      // Account seeds - check if it's a nested path (e.g., "miner.round_id")
      // If nested, the seed is a field value from the account, not the account pubkey itself
      const isNestedPath = seed.path.includes('.');

      if (isNestedPath) {
        // For nested paths, try to find the actual type from account definition
        const accountType = findAccountFieldType(seed.path, seed.account, idl);
        const type = accountType || guessTypeFromPath(seed.path);
        return {
          kind: 'account',
          name: seed.path,
          path: seed.path,
          type,
          displayType: getDisplayType(type),
        };
      }

      // Simple account path - it's the account's pubkey
      return {
        kind: 'account',
        name: seed.path,
        path: seed.path,
        type: 'pubkey' as IdlType,
        displayType: 'Public Key',
      };
    }

    return {
      kind: 'const',
      name: `unknown_${index}`,
      value: [],
    };
  });
}

/**
 * Find field type from account definition
 * For paths like "miner.round_id", finds the type of round_id in the miner account
 */
function findAccountFieldType(path: string, accountTypeName?: string, idl?: AnchorIdl): IdlType | undefined {
  if (!idl?.types || !path.includes('.')) return undefined;

  const pathParts = path.split('.');
  // First part is the account name in instruction, we need accountTypeName or guess it
  const fieldPath = pathParts.slice(1); // e.g., ['round_id']

  if (fieldPath.length === 0) return undefined;

  // Try to find the account type
  let typeName = accountTypeName;

  // If no explicit account type, try to find from idl.accounts
  if (!typeName && idl.accounts) {
    const accountName = pathParts[0];
    // Try to match account name (case-insensitive)
    const matchedAccount = idl.accounts.find(a =>
      a.name.toLowerCase() === accountName.toLowerCase() ||
      a.name.toLowerCase().replace(/account$/i, '') === accountName.toLowerCase()
    );
    if (matchedAccount) {
      typeName = matchedAccount.name;
    }
  }

  if (!typeName) return undefined;

  // Find the type definition
  const typeDef = idl.types.find(t => t.name === typeName);
  if (!typeDef || typeDef.type.kind !== 'struct') return undefined;

  // Navigate through nested fields
  let currentFields = typeDef.type.fields;

  for (let i = 0; i < fieldPath.length; i++) {
    const fieldName = fieldPath[i];

    if (!Array.isArray(currentFields)) return undefined;

    const field = currentFields.find(f =>
      typeof f === 'object' && 'name' in f && f.name === fieldName
    );

    if (!field || typeof field !== 'object' || !('type' in field)) return undefined;

    // If this is the last field, return its type
    if (i === fieldPath.length - 1) {
      return field.type;
    }

    // Otherwise, need to go deeper - get the struct for this field
    const fieldType = field.type;
    if (typeof fieldType === 'object' && 'defined' in fieldType) {
      const nestedTypeDef = idl.types.find(t => t.name === fieldType.defined.name);
      if (!nestedTypeDef || nestedTypeDef.type.kind !== 'struct') return undefined;
      currentFields = nestedTypeDef.type.fields;
    } else {
      return undefined;
    }
  }

  return undefined;
}

/**
 * Find arg type from instruction definition
 * Supports nested paths like "miner.round_id"
 */
function findArgType(path: string, instruction?: IdlInstruction, idl?: AnchorIdl): IdlType | undefined {
  if (!instruction) return undefined;

  // Handle nested paths like "miner.round_id"
  const pathParts = path.split('.');
  const argName = pathParts[0];

  const arg = instruction.args.find(a => a.name === argName);
  if (!arg) return undefined;

  // If simple path, return the type directly
  if (pathParts.length === 1) {
    return arg.type;
  }

  // For nested paths, try to resolve through type definitions
  if (idl?.types && pathParts.length > 1) {
    let currentType = arg.type;

    for (let i = 1; i < pathParts.length; i++) {
      const fieldName = pathParts[i];

      // Get the type name
      let typeName: string | undefined;
      if (typeof currentType === 'object' && 'defined' in currentType) {
        typeName = currentType.defined.name;
      }

      if (!typeName) break;

      // Find the type definition
      const typeDef = idl.types.find(t => t.name === typeName);
      if (!typeDef || typeDef.type.kind !== 'struct') break;

      // Find the field in the struct
      const fields = typeDef.type.fields;
      if (Array.isArray(fields)) {
        const field = fields.find(f =>
          typeof f === 'object' && 'name' in f && f.name === fieldName
        );
        if (field && typeof field === 'object' && 'type' in field) {
          currentType = field.type;
          // If this is the last part, return the type
          if (i === pathParts.length - 1) {
            return currentType;
          }
        } else {
          break;
        }
      }
    }
  }

  // Could not resolve, return undefined to use guessing
  return undefined;
}

/**
 * Get human-readable display type
 */
export function getDisplayType(type: IdlType): string {
  if (typeof type === 'string') {
    switch (type) {
      case 'pubkey': return 'Public Key';
      case 'string': return 'String';
      case 'bytes': return 'Bytes';
      case 'bool': return 'Boolean';
      case 'u8': return 'Number (u8)';
      case 'u16': return 'Number (u16)';
      case 'u32': return 'Number (u32)';
      case 'u64': return 'Number (u64)';
      case 'u128': return 'Number (u128)';
      case 'i8': return 'Number (i8)';
      case 'i16': return 'Number (i16)';
      case 'i32': return 'Number (i32)';
      case 'i64': return 'Number (i64)';
      case 'i128': return 'Number (i128)';
      default: return type;
    }
  }
  if ('array' in type) {
    return `Array[${type.array[1]}]`;
  }
  if ('vec' in type) {
    return 'Vector';
  }
  if ('defined' in type) {
    return type.defined.name;
  }
  return 'Unknown';
}

/**
 * Check if PDA can be auto-derived (only has const seeds)
 */
export function canAutoDerive(seeds: IdlSeed[]): boolean {
  return seeds.every((seed) => seed.kind === 'const');
}

/**
 * Get required inputs for PDA derivation
 */
export function getRequiredSeedInputs(
  seeds: IdlSeed[],
  instruction?: IdlInstruction,
  idl?: AnchorIdl
): PdaSeedConfig[] {
  return parsePdaSeeds(seeds, instruction, idl).filter((seed) => seed.kind !== 'const');
}

/**
 * Derive PDA from seeds and inputs with type information
 */
export function derivePda(
  programId: PublicKey,
  seeds: IdlSeed[],
  inputs: Record<string, string | number | Uint8Array>,
  seedConfigs?: PdaSeedConfig[]
): DerivedPda {
  const seedBuffers: Buffer[] = seeds.map((seed, index) => {
    if (seed.kind === 'const') {
      return Buffer.from(seed.value);
    }

    if (seed.kind === 'arg' || seed.kind === 'account') {
      const inputValue = inputs[seed.path];
      if (inputValue === undefined) {
        throw new Error(`Missing input for seed: ${seed.path}`);
      }

      // Get type from seedConfigs if available
      const config = seedConfigs?.find(c => c.path === seed.path);
      const type = config?.type;

      return convertInputToBuffer(inputValue, type);
    }

    return Buffer.from([]);
  });

  const [address, bump] = PublicKey.findProgramAddressSync(seedBuffers, programId);

  return { address, bump };
}

/**
 * Convert BigInt to Buffer (little-endian)
 * Works in browser without Node.js Buffer methods
 */
function bigIntToBuffer(value: bigint, byteLength: number): Buffer {
  const buf = Buffer.alloc(byteLength);
  let remaining = value;
  for (let i = 0; i < byteLength; i++) {
    buf[i] = Number(remaining & BigInt(0xff));
    remaining = remaining >> BigInt(8);
  }
  return buf;
}

/**
 * Convert input value to buffer based on type
 */
function convertInputToBuffer(
  value: string | number | Uint8Array,
  type?: IdlType
): Buffer {
  // If already Uint8Array
  if (value instanceof Uint8Array) {
    return Buffer.from(value);
  }

  // Handle based on explicit type FIRST
  if (typeof type === 'string') {
    // Numeric types
    const numValue = typeof value === 'number' ? value : parseFloat(String(value));

    switch (type) {
      case 'u8':
      case 'i8': {
        const buf = Buffer.alloc(1);
        if (type === 'u8') buf.writeUInt8(numValue);
        else buf.writeInt8(numValue);
        return buf;
      }
      case 'u16':
      case 'i16': {
        const buf = Buffer.alloc(2);
        if (type === 'u16') buf.writeUInt16LE(numValue);
        else buf.writeInt16LE(numValue);
        return buf;
      }
      case 'u32':
      case 'i32': {
        const buf = Buffer.alloc(4);
        if (type === 'u32') buf.writeUInt32LE(numValue);
        else buf.writeInt32LE(numValue);
        return buf;
      }
      case 'u64':
      case 'i64': {
        return bigIntToBuffer(BigInt(Math.floor(numValue)), 8);
      }
      case 'u128':
      case 'i128': {
        return bigIntToBuffer(BigInt(Math.floor(numValue)), 16);
      }
      case 'string':
        return Buffer.from(String(value), 'utf-8');
      case 'bytes':
        // Try to parse as hex
        if (typeof value === 'string' && value.startsWith('0x')) {
          return Buffer.from(value.slice(2), 'hex');
        }
        return Buffer.from(String(value), 'utf-8');
      case 'pubkey':
        try {
          const pubkey = new PublicKey(value);
          return pubkey.toBuffer();
        } catch {
          throw new Error(`Invalid public key: ${value}`);
        }
    }
  }

  // Fallback: try pubkey first, then string
  if (typeof value === 'string') {
    try {
      const pubkey = new PublicKey(value);
      return pubkey.toBuffer();
    } catch {
      return Buffer.from(value, 'utf-8');
    }
  }

  if (typeof value === 'number') {
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64LE(BigInt(value));
    return buf;
  }

  return Buffer.from(String(value), 'utf-8');
}

/**
 * Try to derive PDA with only const seeds
 */
export function deriveConstPda(
  programId: PublicKey,
  seeds: IdlSeed[]
): DerivedPda | null {
  if (!canAutoDerive(seeds)) {
    return null;
  }

  try {
    return derivePda(programId, seeds, {});
  } catch {
    return null;
  }
}

/**
 * Guess type from path name using word boundaries
 * For nested paths like "miner.round_id", focus on the last segment
 */
function guessTypeFromPath(path: string): IdlType {
  // For nested paths, use the last segment for type guessing
  const segments = path.split('.');
  const lastSegment = segments[segments.length - 1];

  // Convert camelCase/snake_case to words for better matching
  const words = lastSegment
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .toLowerCase()
    .split(/[_\s]+/);

  // Check numeric FIRST - more specific patterns
  const numericWords = ['id', 'index', 'idx', 'nonce', 'count', 'num', 'number', 'amount', 'balance', 'bump', 'seed', 'round', 'epoch', 'slot', 'height', 'level', 'tier', 'version'];
  if (words.some(w => numericWords.includes(w))) {
    return 'u64';
  }

  // String indicators
  const stringWords = ['name', 'symbol', 'title', 'description', 'uri', 'url', 'label', 'tag', 'memo', 'message', 'text'];
  if (words.some(w => stringWords.includes(w))) {
    return 'string';
  }

  // Pubkey indicators - check last (least priority for arg seeds)
  const pubkeyWords = ['pubkey', 'publickey', 'key', 'owner', 'authority', 'user', 'wallet', 'mint', 'token', 'signer', 'payer', 'account', 'address'];
  if (words.some(w => pubkeyWords.includes(w))) {
    return 'pubkey';
  }

  // Default to string for unknown types
  return 'string';
}

/**
 * Format seed value for display
 */
export function formatSeedValue(seed: IdlSeed): string {
  if (seed.kind === 'const') {
    // Try to decode as UTF-8 string
    try {
      const str = Buffer.from(seed.value).toString('utf-8');
      // Check if it's printable ASCII
      if (/^[\x20-\x7E]+$/.test(str)) {
        return `"${str}"`;
      }
    } catch {}
    // Fall back to hex
    return `0x${Buffer.from(seed.value).toString('hex')}`;
  }

  if (seed.kind === 'arg') {
    return `<${seed.path}>`;
  }

  if (seed.kind === 'account') {
    return `<${seed.path}>`;
  }

  return 'unknown';
}
