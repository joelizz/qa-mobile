import { browser, expect } from '@wdio/globals';
import { loginPage } from '../pages/login.page.ts';
import { shopPage } from '../pages/shop.page.ts';
import { demoUser } from '../users.ts';

// What only a device has: a system keyboard and a screen that turns.
describe('Device', () => {
  beforeEach(() => loginPage.open());
  afterEach(() => browser.setOrientation('PORTRAIT'));

  it('opens the system keyboard, which takes part of the visible page', async () => {
    const visibleHeight = () => browser.execute(() => window.visualViewport!.height);
    const before = await visibleHeight();

    await loginPage.email.click();

    await browser.waitUntil(() => browser.isKeyboardShown(), {
      timeoutMsg: 'The system keyboard did not open',
    });
    await browser.waitUntil(async () => (await visibleHeight()) < before, {
      timeoutMsg: 'The keyboard did not reduce the visible page',
    });
  });

  it('goes from one column to two when the phone is turned, and keeps the cart', async () => {
    await loginPage.login(demoUser);
    await shopPage.waitUntilLoaded();
    await shopPage.addToCart('p-1');
    await expect(shopPage.cartTotal).toHaveText('$89.90');
    expect(await shopPage.hasTwoColumns()).toBe(false);

    await browser.setOrientation('LANDSCAPE');

    await browser.waitUntil(() => shopPage.hasTwoColumns(), {
      timeoutMsg: 'The layout did not change to two columns in landscape',
    });
    await expect(shopPage.cartTotal).toHaveText('$89.90');
  });
});
