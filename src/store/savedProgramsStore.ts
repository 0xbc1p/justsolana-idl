import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SavedProgram } from '@/types/program';
import { AnchorIdl } from '@/types/idl';

interface SavedProgramsState {
  programs: SavedProgram[];

  saveProgram: (name: string, address: string, networkId: string, idl: AnchorIdl) => void;
  removeProgram: (id: string) => void;
  updateLastUsed: (id: string) => void;
  getProgramsByNetwork: (networkId: string) => SavedProgram[];
  getProgramByAddress: (address: string, networkId: string) => SavedProgram | undefined;
}

export const useSavedProgramsStore = create<SavedProgramsState>()(
  persist(
    (set, get) => ({
      programs: [],

      saveProgram: (name, address, networkId, idl) =>
        set((state) => {
          // Check if already exists
          const existing = state.programs.find(
            (p) => p.address === address && p.networkId === networkId
          );

          if (existing) {
            // Update existing
            return {
              programs: state.programs.map((p) =>
                p.id === existing.id
                  ? { ...p, name, idl, savedAt: Date.now() }
                  : p
              ),
            };
          }

          // Add new
          return {
            programs: [
              ...state.programs,
              {
                id: `prog-${Date.now()}`,
                name,
                address,
                networkId,
                idl,
                savedAt: Date.now(),
              },
            ],
          };
        }),

      removeProgram: (id) =>
        set((state) => ({
          programs: state.programs.filter((p) => p.id !== id),
        })),

      updateLastUsed: (id) =>
        set((state) => ({
          programs: state.programs.map((p) =>
            p.id === id ? { ...p, lastUsedAt: Date.now() } : p
          ),
        })),

      getProgramsByNetwork: (networkId) => {
        return get().programs.filter((p) => p.networkId === networkId);
      },

      getProgramByAddress: (address, networkId) => {
        return get().programs.find(
          (p) => p.address === address && p.networkId === networkId
        );
      },
    }),
    {
      name: 'justsolana-programs',
    }
  )
);
