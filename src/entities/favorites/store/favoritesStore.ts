import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { FavoritesState, FavoritesData } from "../model/types";
import { Product } from "@/entities/product";

// Local FavoritesActions removed in favor of entity type
type FavoritesStore = FavoritesState;

const initialState: FavoritesData = {
    items: [],
};

export const useFavoritesStore = create<FavoritesStore>()(
    persist(
        (set, get) => ({
            ...initialState,

            addToFavorites: (product) => {
                set((state) => {
                    if (state.items.some((item) => item.product.id === product.id)) {
                        return state;
                    }
                    return {
                        items: [...state.items, { product, addedAt: Date.now() }],
                    };
                });
            },


            removeFromFavorites: (productId) => {
                set((state) => ({
                    items: state.items.filter((item) => item.product.id !== productId),
                }));
            },


            clearFavorites: () => set(initialState),

            toggleFavorite: (product: Product) => {
                const state = get();
                if (state.items.some((item) => item.product.id === product.id)) {
                    state.removeFromFavorites(product.id);
                } else {
                    state.addToFavorites(product);
                }
            },

            // Helpers
            isInFavorites: (productId) => {
                const state = get();
                return state.items.some((item) => item.product.id === productId);
            },

        }),
        {
            name: "dilavia-favorites-storage",
            storage: createJSONStorage(() => localStorage),
            // Persist all state
            partialize: (state) => ({
                items: state.items,
            }),
        }
    )
);
