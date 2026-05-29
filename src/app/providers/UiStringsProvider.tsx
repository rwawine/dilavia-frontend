"use client";

import { createContext, useContext, type ReactNode } from "react";
import { uiStringsFallback, type UiStrings } from "@/services/uiStrings";

const UiStringsContext = createContext<UiStrings>(uiStringsFallback);

interface Props {
  value: UiStrings;
  children: ReactNode;
}

export function UiStringsProvider({ value, children }: Props) {
  return <UiStringsContext.Provider value={value}>{children}</UiStringsContext.Provider>;
}

export function useUiStrings(): UiStrings {
  return useContext(UiStringsContext);
}

export const useCommonStrings = () => useContext(UiStringsContext).common;
export const useHeaderStrings = () => useContext(UiStringsContext).header;
export const useCartStrings = () => useContext(UiStringsContext).cart;
export const useCheckoutStrings = () => useContext(UiStringsContext).checkout;
export const useCatalogStrings = () => useContext(UiStringsContext).catalog;
export const useProductCardStrings = () => useContext(UiStringsContext).productCard;
export const usePopularProductStrings = () => useContext(UiStringsContext).popularProduct;
export const useFavoritesStrings = () => useContext(UiStringsContext).favorites;
export const useReviewsStrings = () => useContext(UiStringsContext).reviews;
export const useContactFormStrings = () => useContext(UiStringsContext).contactForm;
export const useBenefitsStrings = () => useContext(UiStringsContext).benefits;
export const useDesignersStrings = () => useContext(UiStringsContext).designers;
export const useFaqStrings = () => useContext(UiStringsContext).faq;
export const useBlogStrings = () => useContext(UiStringsContext).blog;
export const useNotFoundStrings = () => useContext(UiStringsContext).notFound;
