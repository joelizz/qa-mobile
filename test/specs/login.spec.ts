import { expect } from '@wdio/globals';
import { loginPage } from '../pages/login.page.ts';
import { shopPage } from '../pages/shop.page.ts';
import { demoUser } from '../users.ts';

describe('Login', () => {
  beforeEach(() => loginPage.open());

  it('opens the shop with valid credentials', async () => {
    await loginPage.login(demoUser);

    await expect(shopPage.logout).toBeDisplayed();
  });

  it('shows an error and stays on the login screen with a wrong password', async () => {
    await loginPage.login({ ...demoUser, password: 'wrong' });

    await expect(loginPage.error).toBeDisplayed();
    await expect(loginPage.submit).toBeDisplayed();
    await expect(shopPage.logout).not.toBeExisting();
  });
});
