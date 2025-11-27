import { create } from 'zustand';
import { AnchorIdl } from '@/types/idl';

interface ProgramState {
  idl: AnchorIdl | null;
  programAddress: string | null;
  isLoading: boolean;
  error: string | null;

  setIdl: (idl: AnchorIdl, address: string) => void;
  clearIdl: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useProgramStore = create<ProgramState>((set) => ({
  idl: null,
  programAddress: null,
  isLoading: false,
  error: null,

  setIdl: (idl, address) =>
    set({
      idl,
      programAddress: address,
      error: null,
      isLoading: false,
    }),

  clearIdl: () =>
    set({
      idl: null,
      programAddress: null,
      error: null,
    }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error, isLoading: false }),
}));
