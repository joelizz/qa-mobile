import { browser } from '@wdio/globals';
import { byTestId } from '../test-id.ts';

class LoginPage {
  get email() { return byTestId('login-email'); }
  get password() { return byTestId('login-password'); }
  get submit() { return byTestId('login-submit'); }
  get error() { return byTestId('login-error'); }

  /** Opens the app signed out: the token of a previous test lives in localStorage. */
  async open() {
    await browser.url('/');
    await browser.execute(() => localStorage.clear());
    await browser.refresh();
    await this.submit.waitForDisplayed();
  }

  async login(user: { email: string; password: string }) {
    await this.email.setValue(user.email);
    await this.password.setValue(user.password);
    await this.submit.click();
  }
}

export const loginPage = new LoginPage();
