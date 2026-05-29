"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  checkoutSettingsFallback,
  type CheckoutSettings,
} from "@/services/checkoutSettings";

const CheckoutSettingsContext =
  createContext<CheckoutSettings>(checkoutSettingsFallback);

interface Props {
  value: CheckoutSettings;
  children: ReactNode;
}

export function CheckoutSettingsProvider({ value, children }: Props) {
  return (
    <CheckoutSettingsContext.Provider value={value}>
      {children}
    </CheckoutSettingsContext.Provider>
  );
}

export function useCheckoutSettings(): CheckoutSettings {
  return useContext(CheckoutSettingsContext);
}

export const usePaymentMethods = () =>
  useContext(CheckoutSettingsContext).paymentMethods;
export const useDeliveryMethods = () =>
  useContext(CheckoutSettingsContext).deliveryMethods;
