import { $, $$, browser } from '@wdio/globals';
import { byTestId } from '../test-id.ts';

class ShopPage {
  get logout() { return byTestId('logout'); }
  get cartTotal() { return byTestId('cart-total'); }
  get cartSubmit() { return byTestId('cart-submit'); }

  orderStatus(orderId: string) { return byTestId(`order-${orderId}-status`); }
  orderCancel(orderId: string) { return byTestId(`order-${orderId}-cancel`); }

  /** The product and order lists load separately; both must be there before a test acts. */
  async waitUntilLoaded() {
    await byTestId('product-p-1').waitForDisplayed();
    await $('[data-testid="orders-empty"], li[data-testid^="order-"]').waitForExist();
  }

  async addToCart(productId: string) {
    await byTestId(`product-${productId}-add`).click();
  }

  /** Places the order in the cart and returns its id: the one that was not listed before. */
  async placeOrder(): Promise<string> {
    const before = await this.orderIds();
    await this.cartSubmit.click();
    let created: string | undefined;
    await browser.waitUntil(
      async () => {
        created = (await this.orderIds()).find((id) => !before.includes(id));
        return created !== undefined;
      },
      { timeoutMsg: 'The new order never appeared in "My orders"' },
    );
    return created!;
  }

  private async orderIds(): Promise<string[]> {
    const testIds = await $$('li[data-testid^="order-"]').map((row) => row.getAttribute('data-testid'));
    return testIds.map((testId) => testId!.replace('order-', ''));
  }

  /** True when the cart is to the right of the products, false when it is below them. */
  async hasTwoColumns(): Promise<boolean> {
    return browser.execute(() => {
      const box = (id: string) =>
        document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect();
      return box('cart-submit').left >= box('product-p-1').right;
    });
  }
}

export const shopPage = new ShopPage();
