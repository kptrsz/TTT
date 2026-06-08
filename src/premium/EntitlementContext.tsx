import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Limits, getLimits } from '../config/premium';
import { SubscriptionPackage } from './products';
import { PurchaseProvider, purchases as defaultProvider } from './purchases';

interface EntitlementState {
  /** True once a premium subscription is active. */
  isPremium: boolean;
  /** Tier-aware limits derived from `isPremium`. */
  limits: Limits;
  /** Entitlement still loading from storage on launch. */
  loading: boolean;
  /** A purchase or restore is in flight. */
  busy: boolean;
  /** Subscription options to render in the paywall. */
  packages: SubscriptionPackage[];
  purchase: (packageId: string) => Promise<boolean>;
  restore: () => Promise<boolean>;
}

const EntitlementContext = createContext<EntitlementState | undefined>(undefined);

interface ProviderProps {
  children: React.ReactNode;
  /** Override the IAP backend (used in tests/previews). */
  provider?: PurchaseProvider;
}

/**
 * App-wide source of truth for the premium entitlement. Loads the persisted
 * state on launch and exposes purchase/restore actions backed by the
 * configured `PurchaseProvider`.
 */
export function EntitlementProvider({ children, provider = defaultProvider }: ProviderProps) {
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [packages, setPackages] = useState<SubscriptionPackage[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [active, pkgs] = await Promise.all([provider.init(), provider.getPackages()]);
        if (!cancelled) {
          setIsPremium(active);
          setPackages(pkgs);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [provider]);

  const purchase = useCallback(
    async (packageId: string) => {
      setBusy(true);
      try {
        const active = await provider.purchase(packageId);
        setIsPremium(active);
        return active;
      } finally {
        setBusy(false);
      }
    },
    [provider],
  );

  const restore = useCallback(async () => {
    setBusy(true);
    try {
      const active = await provider.restore();
      setIsPremium(active);
      return active;
    } finally {
      setBusy(false);
    }
  }, [provider]);

  const value = useMemo<EntitlementState>(
    () => ({
      isPremium,
      limits: getLimits(isPremium),
      loading,
      busy,
      packages,
      purchase,
      restore,
    }),
    [isPremium, loading, busy, packages, purchase, restore],
  );

  return <EntitlementContext.Provider value={value}>{children}</EntitlementContext.Provider>;
}

/** Read the premium entitlement anywhere in the tree. */
export function useEntitlement(): EntitlementState {
  const ctx = useContext(EntitlementContext);
  if (!ctx) {
    throw new Error('useEntitlement must be used within an EntitlementProvider');
  }
  return ctx;
}
