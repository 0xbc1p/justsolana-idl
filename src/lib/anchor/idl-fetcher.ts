import { Connection, PublicKey, Keypair } from '@solana/web3.js';
import { Program, AnchorProvider } from '@coral-xyz/anchor';
import { AnchorIdl } from '@/types/idl';

// Create a dummy wallet for read-only operations
const dummyKeypair = Keypair.generate();
const dummyWallet = {
  publicKey: dummyKeypair.publicKey,
  signTransaction: async <T>(tx: T): Promise<T> => tx,
  signAllTransactions: async <T>(txs: T[]): Promise<T[]> => txs,
  payer: dummyKeypair,
};

export async function fetchIdlFromChain(
  programId: string,
  endpoint: string
): Promise<AnchorIdl | null> {
  try {
    const connection = new Connection(endpoint, 'confirmed');
    const programPubkey = new PublicKey(programId);

    const provider = new AnchorProvider(connection, dummyWallet as any, {
      commitment: 'confirmed',
    });

    const idl = await Program.fetchIdl(programPubkey, provider);

    if (!idl) {
      return null;
    }

    return idl as unknown as AnchorIdl;
  } catch (error) {
    console.error('Failed to fetch IDL from chain:', error);
    throw new Error(
      `Failed to fetch IDL for program ${programId}. Make sure the program has an IDL published on-chain.`
    );
  }
}

export function isValidProgramId(address: string): boolean {
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
}
