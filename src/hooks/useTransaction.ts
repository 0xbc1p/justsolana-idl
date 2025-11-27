'use client';

import { useCallback, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey } from '@solana/web3.js';
import { Program, AnchorProvider, Idl, BN } from '@coral-xyz/anchor';
import { AnchorIdl, IdlType, IdlInstructionAccountItem, IdlInstructionAccount } from '@/types/idl';
import { TransactionResult } from '@/types/program';
import { buildTypesMap, flattenAccounts } from '@/lib/anchor/idl-parser';

export function useTransaction(idl: AnchorIdl | null, programAddress: string | null) {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const executeInstruction = useCallback(
    async (
      instructionName: string,
      accounts: Record<string, string>,
      args: Record<string, unknown>
    ): Promise<TransactionResult> => {
      if (!wallet.publicKey || !wallet.signTransaction) {
        throw new Error('Wallet not connected');
      }

      if (!idl || !programAddress) {
        throw new Error('IDL or program address not set');
      }

      setIsLoading(true);
      setError(null);

      try {
        const provider = new AnchorProvider(
          connection,
          wallet as any,
          { commitment: 'confirmed' }
        );

        const program = new Program(idl as unknown as Idl, provider);

        // Find the instruction in IDL to get arg types and account info
        const instruction = idl.instructions.find((i) => i.name === instructionName);
        if (!instruction) {
          throw new Error(`Instruction ${instructionName} not found in IDL`);
        }

        // Build accounts map with PublicKey instances
        // Convert snake_case to camelCase for Anchor SDK compatibility
        const accountsMap: Record<string, PublicKey> = {};
        for (const [name, address] of Object.entries(accounts)) {
          if (address) {
            const camelCaseName = snakeToCamelCase(name);
            accountsMap[camelCaseName] = new PublicKey(address);
          }
        }

        // Validate that all signer accounts match the connected wallet
        // (since we can only sign with the connected wallet)
        const flatAccounts = flattenAccounts(instruction.accounts);
        for (const acc of flatAccounts) {
          if (acc.signer) {
            const camelName = snakeToCamelCase(acc.name);
            const accountPubkey = accountsMap[camelName];
            if (accountPubkey && !accountPubkey.equals(wallet.publicKey)) {
              throw new Error(
                `Account "${acc.name}" is marked as signer but doesn't match connected wallet. ` +
                `Expected: ${wallet.publicKey.toBase58()}, Got: ${accountPubkey.toBase58()}`
              );
            }
          }
        }

        // Convert args to proper types
        const typesMap = buildTypesMap(idl.types);
        const convertedArgs = instruction.args.map((argDef) => {
          const value = args[argDef.name];
          return convertArgValue(value, argDef.type, typesMap);
        });

        // Build and send transaction using Anchor's rpc() which handles signing
        const methodBuilder = (program.methods as any)[instructionName](...convertedArgs);
        const signature = await methodBuilder
          .accounts(accountsMap)
          .rpc({ commitment: 'confirmed' });

        return {
          signature,
          status: 'success',
        };
      } catch (err: any) {
        // Extract more detailed error message
        let errorMessage = err.message || 'Transaction failed';

        // Handle Anchor/Solana specific errors
        if (err.logs) {
          const logError = err.logs.find((log: string) => log.includes('Error') || log.includes('failed'));
          if (logError) {
            errorMessage = `${errorMessage}\n\nProgram Log: ${logError}`;
          }
        }

        // Handle simulation errors
        if (err.simulationResponse?.logs) {
          console.error('Simulation logs:', err.simulationResponse.logs);
        }

        setError(errorMessage);
        return {
          signature: '',
          status: 'error',
          error: errorMessage,
        };
      } finally {
        setIsLoading(false);
      }
    },
    [connection, wallet, idl, programAddress]
  );

  return { executeInstruction, isLoading, error };
}

// Convert form values to proper types for Anchor
function convertArgValue(
  value: unknown,
  type: IdlType,
  typesMap: Map<string, any>
): unknown {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof type === 'string') {
    switch (type) {
      case 'pubkey':
        return new PublicKey(value as string);
      case 'bool':
        return Boolean(value);
      case 'string':
        return String(value);
      case 'bytes':
        // Handle hex or base58 encoded bytes
        const str = value as string;
        if (str.startsWith('0x')) {
          return Buffer.from(str.slice(2), 'hex');
        }
        return Buffer.from(str);
      case 'u64':
      case 'u128':
      case 'i64':
      case 'i128':
        return new BN(value as string);
      case 'u8':
      case 'u16':
      case 'u32':
      case 'i8':
      case 'i16':
      case 'i32':
        return Number(value);
      case 'f32':
      case 'f64':
        return parseFloat(value as string);
      default:
        return value;
    }
  }

  if ('option' in type) {
    if (value === null) return null;
    return convertArgValue(value, type.option, typesMap);
  }

  if ('vec' in type) {
    if (!Array.isArray(value)) return [];
    return value.map((item) => convertArgValue(item, type.vec, typesMap));
  }

  if ('array' in type) {
    if (!Array.isArray(value)) return [];
    return value.map((item) => convertArgValue(item, type.array[0], typesMap));
  }

  if ('defined' in type) {
    const typeDef = typesMap.get(type.defined.name);
    if (!typeDef) return value;

    if (typeDef.type.kind === 'struct') {
      const fields = typeDef.type.fields;
      const obj = value as Record<string, unknown>;
      const result: Record<string, unknown> = {};

      if (Array.isArray(fields) && fields.length > 0 && 'name' in fields[0]) {
        for (const field of fields as Array<{ name: string; type: IdlType }>) {
          result[field.name] = convertArgValue(obj[field.name], field.type, typesMap);
        }
      }

      return result;
    }

    if (typeDef.type.kind === 'enum') {
      const enumValue = value as { variant: string; fields?: unknown };
      return { [enumValue.variant.toLowerCase()]: enumValue.fields || {} };
    }
  }

  return value;
}

// Convert snake_case to camelCase
function snakeToCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}
