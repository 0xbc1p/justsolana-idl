import {
  AnchorIdl,
  LegacyAnchorIdl,
  IdlInstruction,
  IdlInstructionAccount,
  IdlInstructionAccountItem,
  IdlTypeDef,
  IdlType,
  isLegacyIdl,
  isAnchorIdl,
  isIdlInstructionAccount,
  isIdlAccounts,
} from '@/types/idl';

export type IdlVersion = 'legacy' | '0.30+';

export function detectIdlVersion(idl: unknown): IdlVersion {
  if (isAnchorIdl(idl)) {
    return '0.30+';
  }
  if (isLegacyIdl(idl)) {
    return 'legacy';
  }
  throw new Error('Unknown IDL format');
}

export function parseIdl(raw: unknown): AnchorIdl {
  const version = detectIdlVersion(raw);

  if (version === '0.30+') {
    return raw as AnchorIdl;
  }

  // Convert legacy IDL to new format
  return convertLegacyIdl(raw as LegacyAnchorIdl);
}

function convertLegacyIdl(legacy: LegacyAnchorIdl): AnchorIdl {
  return {
    address: legacy.metadata?.address || '',
    metadata: {
      name: legacy.name,
      version: legacy.version,
      spec: '0.0.0', // Mark as converted from legacy
    },
    instructions: legacy.instructions.map((instr) => ({
      name: instr.name,
      discriminator: [], // Legacy IDLs don't include discriminators
      docs: instr.docs,
      accounts: instr.accounts.map((acc) => ({
        name: acc.name,
        writable: acc.isMut,
        signer: acc.isSigner,
        optional: acc.isOptional,
        docs: acc.docs,
        pda: acc.pda,
      })),
      args: instr.args,
    })),
    accounts: legacy.accounts?.map((acc) => ({
      name: acc.name,
      discriminator: [],
    })),
    types: legacy.types,
    events: legacy.events,
    errors: legacy.errors,
  };
}

export function validateIdl(idl: unknown): { valid: boolean; error?: string } {
  try {
    if (typeof idl !== 'object' || idl === null) {
      return { valid: false, error: 'IDL must be an object' };
    }

    // Check for 0.30+ format
    if ('address' in idl && 'metadata' in idl) {
      const anchor = idl as AnchorIdl;
      if (!anchor.instructions || !Array.isArray(anchor.instructions)) {
        return { valid: false, error: 'IDL must have instructions array' };
      }
      return { valid: true };
    }

    // Check for legacy format
    if ('name' in idl && 'version' in idl) {
      const legacy = idl as LegacyAnchorIdl;
      if (!legacy.instructions || !Array.isArray(legacy.instructions)) {
        return { valid: false, error: 'IDL must have instructions array' };
      }
      return { valid: true };
    }

    return { valid: false, error: 'Invalid IDL format' };
  } catch (e) {
    return { valid: false, error: 'Failed to validate IDL' };
  }
}

// Flatten nested accounts (for IDL accounts that have nested groups)
export function flattenAccounts(
  accounts: IdlInstructionAccountItem[]
): IdlInstructionAccount[] {
  const result: IdlInstructionAccount[] = [];

  for (const item of accounts) {
    if (isIdlInstructionAccount(item)) {
      result.push(item);
    } else if (isIdlAccounts(item)) {
      // Recursively flatten nested accounts
      result.push(...flattenAccounts(item.accounts));
    }
  }

  return result;
}

// Build a map of type definitions for quick lookup
export function buildTypesMap(types?: IdlTypeDef[]): Map<string, IdlTypeDef> {
  const map = new Map<string, IdlTypeDef>();
  if (types) {
    for (const type of types) {
      map.set(type.name, type);
    }
  }
  return map;
}

// Get human-readable type name
export function getTypeName(type: IdlType): string {
  if (typeof type === 'string') {
    return type;
  }

  if ('option' in type) {
    return `Option<${getTypeName(type.option)}>`;
  }

  if ('coption' in type) {
    return `COption<${getTypeName(type.coption)}>`;
  }

  if ('vec' in type) {
    return `Vec<${getTypeName(type.vec)}>`;
  }

  if ('array' in type) {
    return `[${getTypeName(type.array[0])}; ${type.array[1]}]`;
  }

  if ('defined' in type) {
    return type.defined.name;
  }

  if ('generic' in type) {
    return type.generic;
  }

  return 'unknown';
}

// Check if type is a numeric type
export function isNumericType(type: IdlType): boolean {
  if (typeof type !== 'string') return false;
  return [
    'u8', 'u16', 'u32', 'u64', 'u128',
    'i8', 'i16', 'i32', 'i64', 'i128',
    'f32', 'f64',
  ].includes(type);
}

// Get numeric range for validation
export function getNumericRange(type: string): { min: bigint; max: bigint } | null {
  const ranges: Record<string, { min: bigint; max: bigint }> = {
    u8: { min: 0n, max: 255n },
    u16: { min: 0n, max: 65535n },
    u32: { min: 0n, max: 4294967295n },
    u64: { min: 0n, max: 18446744073709551615n },
    u128: { min: 0n, max: 340282366920938463463374607431768211455n },
    i8: { min: -128n, max: 127n },
    i16: { min: -32768n, max: 32767n },
    i32: { min: -2147483648n, max: 2147483647n },
    i64: { min: -9223372036854775808n, max: 9223372036854775807n },
    i128: { min: -170141183460469231731687303715884105728n, max: 170141183460469231731687303715884105727n },
  };
  return ranges[type] || null;
}
