// Anchor 0.30+ IDL Types

export interface AnchorIdl {
  address: string;
  metadata: IdlMetadata;
  docs?: string[];
  instructions: IdlInstruction[];
  accounts?: IdlAccountDef[];
  events?: IdlEvent[];
  errors?: IdlError[];
  types?: IdlTypeDef[];
  constants?: IdlConstant[];
}

export interface IdlMetadata {
  name: string;
  version: string;
  spec: string;
  description?: string;
  repository?: string;
  contact?: string;
}

export interface IdlInstruction {
  name: string;
  discriminator: number[];
  docs?: string[];
  accounts: IdlInstructionAccountItem[];
  args: IdlField[];
  returns?: IdlType;
}

export type IdlInstructionAccountItem = IdlInstructionAccount | IdlAccounts;

export interface IdlInstructionAccount {
  name: string;
  docs?: string[];
  writable?: boolean;
  signer?: boolean;
  optional?: boolean;
  address?: string;
  pda?: IdlPda;
  relations?: string[];
}

export interface IdlAccounts {
  name: string;
  accounts: IdlInstructionAccountItem[];
}

export interface IdlPda {
  seeds: IdlSeed[];
  program?: IdlSeed;
}

export type IdlSeed =
  | { kind: 'const'; value: number[] }
  | { kind: 'arg'; path: string }
  | { kind: 'account'; path: string; account?: string };

export interface IdlAccountDef {
  name: string;
  discriminator: number[];
}

export interface IdlTypeDef {
  name: string;
  docs?: string[];
  serialization?: 'borsh' | 'bytemuck' | 'bytemuckunsafe';
  generics?: IdlTypeDefGeneric[];
  type: IdlTypeDefTy;
}

export interface IdlTypeDefGeneric {
  kind: 'type' | 'const';
  name: string;
  type?: IdlType;
}

export type IdlTypeDefTy =
  | { kind: 'struct'; fields: IdlDefinedFields }
  | { kind: 'enum'; variants: IdlEnumVariant[] }
  | { kind: 'type'; alias: IdlType };

export type IdlDefinedFields = IdlField[] | IdlType[];

export interface IdlField {
  name: string;
  docs?: string[];
  type: IdlType;
}

export interface IdlEnumVariant {
  name: string;
  fields?: IdlDefinedFields;
}

// IDL Type System
export type IdlType =
  | 'bool'
  | 'u8' | 'u16' | 'u32' | 'u64' | 'u128'
  | 'i8' | 'i16' | 'i32' | 'i64' | 'i128'
  | 'f32' | 'f64'
  | 'string'
  | 'bytes'
  | 'pubkey'
  | IdlTypeOption
  | IdlTypeCOption
  | IdlTypeVec
  | IdlTypeArray
  | IdlTypeDefined
  | IdlTypeGeneric;

export interface IdlTypeOption {
  option: IdlType;
}

export interface IdlTypeCOption {
  coption: IdlType;
}

export interface IdlTypeVec {
  vec: IdlType;
}

export interface IdlTypeArray {
  array: [IdlType, number];
}

export interface IdlTypeDefined {
  defined: {
    name: string;
    generics?: IdlGenericArg[];
  };
}

export interface IdlTypeGeneric {
  generic: string;
}

export type IdlGenericArg =
  | { kind: 'type'; type: IdlType }
  | { kind: 'const'; value: string };

export interface IdlEvent {
  name: string;
  discriminator: number[];
}

export interface IdlError {
  code: number;
  name: string;
  msg?: string;
}

export interface IdlConstant {
  name: string;
  type: IdlType;
  value: string;
}

// Legacy IDL Format (pre-0.30)
export interface LegacyAnchorIdl {
  version: string;
  name: string;
  instructions: LegacyInstruction[];
  accounts?: LegacyAccountDef[];
  types?: IdlTypeDef[];
  events?: IdlEvent[];
  errors?: IdlError[];
  metadata?: { address: string };
}

export interface LegacyInstruction {
  name: string;
  docs?: string[];
  accounts: LegacyInstructionAccount[];
  args: IdlField[];
}

export interface LegacyInstructionAccount {
  name: string;
  isMut: boolean;
  isSigner: boolean;
  docs?: string[];
  isOptional?: boolean;
  pda?: IdlPda;
}

export interface LegacyAccountDef {
  name: string;
  type: {
    kind: 'struct';
    fields: IdlField[];
  };
}

// Type guards
export function isIdlInstructionAccount(item: IdlInstructionAccountItem): item is IdlInstructionAccount {
  return !('accounts' in item);
}

export function isIdlAccounts(item: IdlInstructionAccountItem): item is IdlAccounts {
  return 'accounts' in item;
}

export function isLegacyIdl(idl: unknown): idl is LegacyAnchorIdl {
  return (
    typeof idl === 'object' &&
    idl !== null &&
    'name' in idl &&
    'version' in idl &&
    !('address' in idl)
  );
}

export function isAnchorIdl(idl: unknown): idl is AnchorIdl {
  return (
    typeof idl === 'object' &&
    idl !== null &&
    'address' in idl &&
    'metadata' in idl
  );
}
