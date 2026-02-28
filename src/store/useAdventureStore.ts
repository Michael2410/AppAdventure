import { create } from 'zustand';
import { Adventure } from '../types/adventure';

interface AdventureStore {
    adventures: Adventure[];
    isLoading: boolean;
    setAdventures: (adventures: Adventure[]) => void;
    setLoading: (loading: boolean) => void;
    getPlannedAdventures: () => Adventure[];
    getLivedAdventures: () => Adventure[];
    getAdventureById: (id: string) => Adventure | undefined;
    getTotalBudget: () => number;
}

export const useAdventureStore = create<AdventureStore>((set, get) => ({
    adventures: [],
    isLoading: true,

    setAdventures: (adventures) => set({ adventures }),
    setLoading: (isLoading) => set({ isLoading }),

    getPlannedAdventures: () =>
        get().adventures.filter((a) => a.status === 'planned'),

    getLivedAdventures: () =>
        get().adventures.filter((a) => a.status === 'lived'),

    getAdventureById: (id) =>
        get().adventures.find((a) => a.id === id),

    getTotalBudget: () =>
        get()
            .adventures.filter((a) => a.status === 'lived' && a.budget)
            .reduce((sum, a) => sum + (a.budget || 0), 0),
}));
