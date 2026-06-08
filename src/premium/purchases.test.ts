import { SUBSCRIPTION_PACKAGES } from './products';
import { MockPurchaseProvider } from './purchases';
import { createMemoryStore } from './storage';

// Zero latency keeps the tests fast; an injected memory store keeps them
// isolated from AsyncStorage.
const makeProvider = () => new MockPurchaseProvider(createMemoryStore(), 0);

describe('MockPurchaseProvider', () => {
  it('starts with no entitlement', async () => {
    const provider = makeProvider();
    expect(await provider.init()).toBe(false);
    expect(await provider.restore()).toBe(false);
  });

  it('exposes the configured subscription packages', async () => {
    const provider = makeProvider();
    expect(await provider.getPackages()).toEqual(SUBSCRIPTION_PACKAGES);
  });

  it('grants premium after a successful purchase', async () => {
    const provider = makeProvider();
    expect(await provider.purchase(SUBSCRIPTION_PACKAGES[0].id)).toBe(true);
    expect(await provider.restore()).toBe(true);
  });

  it('persists the entitlement across provider instances (app relaunch)', async () => {
    const store = createMemoryStore();
    const first = new MockPurchaseProvider(store, 0);
    await first.purchase(SUBSCRIPTION_PACKAGES[1].id);

    const second = new MockPurchaseProvider(store, 0);
    expect(await second.init()).toBe(true);
  });

  it('rejects unknown products', async () => {
    const provider = makeProvider();
    await expect(provider.purchase('not_a_real_product')).rejects.toThrow('Unknown product');
    expect(await provider.init()).toBe(false);
  });

  it('clears the entitlement on reset', async () => {
    const provider = makeProvider();
    await provider.purchase(SUBSCRIPTION_PACKAGES[0].id);
    await provider._reset();
    expect(await provider.init()).toBe(false);
  });
});
