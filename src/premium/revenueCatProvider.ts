import type {
  CustomerInfo,
  PurchasesOffering,
  PurchasesPackage,
} from 'react-native-purchases';
import { getRevenueCatApiKey } from './config';
import { PREMIUM_ENTITLEMENT_ID, SubscriptionPackage } from './products';
import { PurchaseProvider } from './purchases';

// The native SDK is loaded lazily so this module is safe to import anywhere
// (tests, Expo Go, the mock-provider path) without pulling in a native module
// that may not exist. It's only required once a real RevenueCat key is present.
type PurchasesSdk = typeof import('react-native-purchases').default;

let sdk: PurchasesSdk | null = null;
function getSdk(): PurchasesSdk {
  if (!sdk) {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    sdk = require('react-native-purchases').default as PurchasesSdk;
  }
  return sdk;
}

function hasPremium(info: CustomerInfo): boolean {
  return info.entitlements.active[PREMIUM_ENTITLEMENT_ID] !== undefined;
}

function wasCancelled(error: unknown): boolean {
  // RevenueCat surfaces user cancellation as a non-fatal error.
  const e = error as { userCancelled?: boolean; code?: string };
  return e?.userCancelled === true || e?.code === '1';
}

function toSubscriptionPackage(pkg: PurchasesPackage): SubscriptionPackage {
  const isAnnual = pkg.packageType === 'ANNUAL';
  return {
    id: pkg.identifier,
    period: isAnnual ? 'yearly' : 'monthly',
    title: pkg.product.title || (isAnnual ? 'Yearly' : 'Monthly'),
    price: pkg.product.priceString,
    tagline: isAnnual ? 'Best value · billed yearly' : 'Billed monthly · cancel anytime',
    bestValue: isAnnual,
  };
}

/**
 * Production `PurchaseProvider` backed by RevenueCat (`react-native-purchases`).
 * Requires a development/EAS build with a configured SDK key — it does not run
 * in Expo Go. When no key is set the app uses `MockPurchaseProvider` instead
 * (see `purchases.ts`).
 */
export class RevenueCatPurchaseProvider implements PurchaseProvider {
  private configured = false;
  /** Maps our package ids back to the native packages needed to purchase. */
  private readonly nativePackages = new Map<string, PurchasesPackage>();

  private ensureConfigured(): void {
    if (this.configured) return;
    getSdk().configure({ apiKey: getRevenueCatApiKey() });
    this.configured = true;
  }

  async init(): Promise<boolean> {
    this.ensureConfigured();
    const info = await getSdk().getCustomerInfo();
    return hasPremium(info);
  }

  async getPackages(): Promise<SubscriptionPackage[]> {
    this.ensureConfigured();
    const offerings = await getSdk().getOfferings();
    const current: PurchasesOffering | null = offerings.current;
    if (!current) return [];

    this.nativePackages.clear();
    const packages: SubscriptionPackage[] = [];
    for (const pkg of current.availablePackages) {
      this.nativePackages.set(pkg.identifier, pkg);
      packages.push(toSubscriptionPackage(pkg));
    }
    return packages;
  }

  async purchase(packageId: string): Promise<boolean> {
    this.ensureConfigured();
    const native = this.nativePackages.get(packageId);
    if (!native) {
      throw new Error(`Unknown product: ${packageId}`);
    }
    try {
      const { customerInfo } = await getSdk().purchasePackage(native);
      return hasPremium(customerInfo);
    } catch (error) {
      if (wasCancelled(error)) return false;
      throw error;
    }
  }

  async restore(): Promise<boolean> {
    this.ensureConfigured();
    const info = await getSdk().restorePurchases();
    return hasPremium(info);
  }
}
