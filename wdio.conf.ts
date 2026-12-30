import { mkdir } from 'node:fs/promises';
import { browser } from '@wdio/globals';

const MINUTE = 60_000;

export const config: WebdriverIO.Config = {
  runner: 'local',
  specs: ['./test/specs/**/*.spec.ts'],
  maxInstances: 1, // One emulator, one session at a time.

  // Inside the emulator, 10.0.2.2 is the machine that runs it; localhost is the emulator.
  baseUrl: process.env.BASE_URL ?? 'http://10.0.2.2:5173',

  capabilities: [
    {
      platformName: 'Android',
      browserName: 'Chrome',
      'appium:automationName': 'UiAutomator2',
      // Android 13+ asks about notifications on Chrome's first run; the dialog would cover the page.
      // Spread because WebdriverIO's types do not list this capability yet.
      ...{ 'appium:chromedriverGrantPermissions': true },
      // The defaults (20 to 30 s) are short for a freshly booted emulator on a CI machine.
      'appium:adbExecTimeout': 2 * MINUTE,
      'appium:uiautomator2ServerInstallTimeout': 2 * MINUTE,
      'appium:uiautomator2ServerLaunchTimeout': 2 * MINUTE,
      // Plain WebDriver is enough here; no BiDi socket to keep open.
      'wdio:enforceWebDriverClassic': true,
    },
  ],

  services: [
    [
      'appium',
      {
        // Lets the driver fetch the Chromedriver that matches the Chrome on the device.
        args: { address: '127.0.0.1', allowInsecure: 'uiautomator2:chromedriver_autodownload' },
        appiumStartTimeout: MINUTE,
        logPath: './reports/appium.log',
      },
    ],
  ],

  // Creating the first session installs Appium's helper apps and downloads Chromedriver.
  connectionRetryTimeout: 5 * MINUTE,
  connectionRetryCount: 1,
  waitforTimeout: 20_000,

  framework: 'mocha',
  mochaOpts: { ui: 'bdd', timeout: 3 * MINUTE },

  reporters: ['spec', ['junit', { outputDir: './reports/junit' }]],
  logLevel: 'warn',

  async afterTest(test, _context, { passed }) {
    if (passed) return;
    await mkdir('./reports/screenshots', { recursive: true });
    const name = `${test.parent} ${test.title}`.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    await browser.saveScreenshot(`./reports/screenshots/${name}.png`);
  },
};
