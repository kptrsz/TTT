import { PREMIUM_ENTITLEMENT_ID } from './products';

// Stand in for the native SDK. The name must start with "mock" so jest allows
// referencing it inside the hoisted factory below.
const mockSdk = {
  configure: jest.fn(),
  getCustomerInfo: jest.fn(),
  getOfferings: jest.fn(),
  purchasePackage: jest.fn(),
  restorePurchases: jest.fn(),
};

jest.mock('react-native-purchases', () => ({ __esModule: true, default: mockSdk }));

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { RevenueCatPurchaseProvider } = require('./revenueCatProvider');

const customerInfo = (premium: boolean) => ({
  entitlements: { active: premium ? { [PREMIUM_ENTITLEMENT_ID]: { isActive: true } } : {} },
});

const monthly = {
  identifier: '$rc_monthly',
  packageType: 'MONTHLY',
  product: { priceString: '$2.99', title: 'Monthly' },
};
const annual = {
  identifier: '$rc_annual',
  packageType: 'ANNUAL',
  product: { priceString: '$19.99', title: 'Yearly' },
};

beforeEach(() => {
  jest.clearAllMocks();
  mockSdk.getOfferings.mockResolvedValue({ current: { availablePackages: [monthly, annual] }, all: {} });
  mockSdk.getCustomerInfo.mockResolvedValue(customerInfo(false));
  mockSdk.restorePurchases.mockResolvedValue(customerInfo(false));
});

describe('RevenueCatPurchaseProvider', () => {
  it('configures the SDK once across calls', async () => {
    const provider = new RevenueCatPurchaseProvider();
    await provider.init();
    await provider.getPackages();
    expect(mockSdk.configure).toHaveBeenCalledTimes(1);
  });

  it('maps the current offering to subscription packages', async () => {
    const provider = new RevenueCatPurchaseProvider();
    const packages = await provider.getPackages();
    expect(packages).toEqual([
      expect.objectContaining({ id: '$rc_monthly', period: 'monthly', price: '$2.99' }),
      expect.objectContaining({ id: '$rc_annual', period: 'yearly', price: '$19.99', bestValue: true }),
    ]);
  });

  it('reflects the active entitlement on init', async () => {
    mockSdk.getCustomerInfo.mockResolvedValue(customerInfo(true));
    const provider = new RevenueCatPurchaseProvider();
    expect(await provider.init()).toBe(true);
  });

  it('purchases the matching native package and reports entitlement', async () => {
    mockSdk.purchasePackage.mockResolvedValue({ customerInfo: customerInfo(true) });
    const provider = new RevenueCatPurchaseProvider();
    await provider.getPackages();
    expect(await provider.purchase('$rc_annual')).toBe(true);
    expect(mockSdk.purchasePackage).toHaveBeenCalledWith(annual);
  });

  it('treats a user cancellation as a non-fatal no-op', async () => {
    mockSdk.purchasePackage.mockRejectedValue({ userCancelled: true, code: '1' });
    const provider = new RevenueCatPurchaseProvider();
    await provider.getPackages();
    expect(await provider.purchase('$rc_monthly')).toBe(false);
  });

  it('rethrows non-cancellation purchase errors', async () => {
    mockSdk.purchasePackage.mockRejectedValue({ code: '2', message: 'Network error' });
    const provider = new RevenueCatPurchaseProvider();
    await provider.getPackages();
    await expect(provider.purchase('$rc_monthly')).rejects.toMatchObject({ code: '2' });
  });

  it('rejects unknown product ids', async () => {
    const provider = new RevenueCatPurchaseProvider();
    await provider.getPackages();
    await expect(provider.purchase('nope')).rejects.toThrow('Unknown product');
  });

  it('restores entitlements from the store', async () => {
    mockSdk.restorePurchases.mockResolvedValue(customerInfo(true));
    const provider = new RevenueCatPurchaseProvider();
    expect(await provider.restore()).toBe(true);
  });
});
