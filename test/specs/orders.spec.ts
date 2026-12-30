import { expect } from '@wdio/globals';
import { loginPage } from '../pages/login.page.ts';
import { shopPage } from '../pages/shop.page.ts';
import { demoUser } from '../users.ts';

// The app confirms an order in the background, 8 s after it is placed (scripts/app-dir.mjs).
const PROCESSED = { wait: 40_000 };

describe('Orders', () => {
  beforeEach(async () => {
    await loginPage.open();
    await loginPage.login(demoUser);
    await shopPage.waitUntilLoaded();
  });

  it('confirms an order after background processing', async () => {
    await shopPage.addToCart('p-1');
    await expect(shopPage.cartTotal).toHaveText('$89.90');

    const orderId = await shopPage.placeOrder();

    await expect(shopPage.orderStatus(orderId)).toHaveText('PROCESSING');
    await expect(shopPage.orderStatus(orderId)).toHaveText('CONFIRMED', PROCESSED);
    await expect(shopPage.orderCancel(orderId)).not.toBeExisting();
  });

  it('cancels an order, and it stays cancelled', async () => {
    await shopPage.addToCart('p-2');
    const cancelled = await shopPage.placeOrder();
    await shopPage.orderCancel(cancelled).click();
    await expect(shopPage.orderStatus(cancelled)).toHaveText('CANCELLED');

    // A later order being confirmed proves the first one had its chance to be, and was not.
    await shopPage.addToCart('p-3');
    const later = await shopPage.placeOrder();
    await expect(shopPage.orderStatus(later)).toHaveText('CONFIRMED', PROCESSED);
    await expect(shopPage.orderStatus(cancelled)).toHaveText('CANCELLED');
  });
});
