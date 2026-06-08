// Subscription catalog. These ids mirror the products you'd configure in the
// App Store / Play Console (and map 1:1 to a RevenueCat offering). The real
// store fills in localized prices at runtime; the values here are the fallback
// display copy used by the mock provider and while offerings load.

/** The entitlement a successful purchase grants. */
export const PREMIUM_ENTITLEMENT_ID = 'premium';

export type BillingPeriod = 'monthly' | 'yearly';

export interface SubscriptionPackage {
  id: string;
  period: BillingPeriod;
  title: string;
  /** Display price, e.g. "$2.99". Replaced by the store's localized price. */
  price: string;
  /** Short value-prop shown under the price. */
  tagline: string;
  /** Whether to highlight this option in the paywall. */
  bestValue?: boolean;
}

export const SUBSCRIPTION_PACKAGES: SubscriptionPackage[] = [
  {
    id: 'ttt_premium_monthly',
    period: 'monthly',
    title: 'Monthly',
    price: '$2.99',
    tagline: 'Billed monthly · cancel anytime',
  },
  {
    id: 'ttt_premium_yearly',
    period: 'yearly',
    title: 'Yearly',
    price: '$19.99',
    tagline: 'Best value · ~44% off monthly',
    bestValue: true,
  },
];
