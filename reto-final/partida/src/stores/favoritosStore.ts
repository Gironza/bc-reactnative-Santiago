import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface FavoritosState {
  ids: number[];
  toggle: (id: number) => void;
  limpiar: () => void;
}

export const useFavoritos = create<FavoritosState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set((state) => {
          if (state.ids.includes(id)) {
            return { ids: state.ids.filter((x) => x !== id) };
          }
          state.ids.push(id);
          return { ids: state.ids };
        }),
      limpiar: () => set({ ids: [] }),
    }),
    {
      name: 'casa-musical-favoritos',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ ids: state.ids }),
    },
  ),
);
