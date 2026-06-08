import { isRevenueCatConfigured } from './config';
import { KeyValueStore, asyncStorageStore } from './storage';
import {
  PREMIUM_ENTITLEMENT_ID,
  SUBSCRIPTION_PACKAGES,
  SubscriptionPackage,
} from './products';

// Abstraction over the in-app-purchase backend. The app talks to this
// interface only, so a real SDK (RevenueCat's `Purchases`, or
// `expo-in-app-purchases`) can be dropped in without touching the UI or the
// entitlement context — implement these four methods against the SDK and swap
// the exported `purchases` singleton below.
export interface PurchaseProvider {
  /** Restore persisted/remote entitlement state. Called once on launch. */
  init(): Promise<boolean>;
  /** Available subscription options to render in the paywall. */
  getPackages(): Promise<SubscriptionPackage[]>;
  /** Buy a package; resolves to the resulting `isPremium` state. */
  purchase(packageId: string): Promise<boolean>;
  /** Re-sync entitlements from the store (e.g. after reinstall). */
  restore(): Promise<boolean>;
}

const ENTITLEMENT_KEY = `@ttt/entitlement/${PREMIUM_ENTITLEMENT_ID}`;

/**
 * Mock provider used until the native IAP SDK is wired up. It simulates store
 * latency and persists the granted entitlement locally so premium survives app
 * restarts — exactly the lifecycle a real provider exposes.
 */
export class MockPurchaseProvider implements PurchaseProvider {
  constructor(
    private readonly store: KeyValueStore = asyncStorageStore,
    private readonly latencyMs = 600,
  ) {}

  async init(): Promise<boolean> {
    return (await this.store.getItem(ENTITLEMENT_KEY)) === 'active';
  }

  async getPackages(): Promise<SubscriptionPackage[]> {
    return SUBSCRIPTION_PACKAGES;
  }

  async purchase(packageId: string): Promise<boolean> {
    const known = SUBSCRIPTION_PACKAGES.some((p) => p.id === packageId);
    if (!known) {
      throw new Error(`Unknown product: ${packageId}`);
    }
    await this.delay();
    await this.store.setItem(ENTITLEMENT_KEY, 'active');
    return true;
  }

  async restore(): Promise<boolean> {
    await this.delay();
    return (await this.store.getItem(ENTITLEMENT_KEY)) === 'active';
  }

  /** Test-only helper to clear a simulated purchase. */
  async _reset(): Promise<void> {
    await this.store.removeItem(ENTITLEMENT_KEY);
  }

  private delay(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, this.latencyMs));
  }
}

// The app-wide instance. Uses RevenueCat when a public SDK key is configured
// (a real dev/EAS build), and falls back to the mock provider otherwise so the
// paywall stays functional in Expo Go, tests and CI. `revenueCatProvider` is
// imported lazily to keep the native module out of the mock path entirely.
function createProvider(): PurchaseProvider {
  if (isRevenueCatConfigured()) {
    const { RevenueCatPurchaseProvider } = require('./revenueCatProvider');
    return new RevenueCatPurchaseProvider();
  }
  return new MockPurchaseProvider();
}

export const purchases: PurchaseProvider = createProvider();
