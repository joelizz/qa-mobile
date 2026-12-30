import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

/** Where the app under test lives: APP_DIR, or the sibling folder `qa-lab-app`. */
export const appDir = resolve(root, process.env.APP_DIR ?? '../qa-lab-app');

if (!existsSync(resolve(appDir, 'package.json'))) {
  throw new Error(`App not found in ${appDir}. Clone qa-lab-app there or set APP_DIR.`);
}

/**
 * Settings for the app while it is under test. An emulator is slow, so an order stays
 * in PROCESSING for longer: the "cancel" test needs time to reach the button.
 */
export const appEnv = { PROCESSING_DELAY_MS: process.env.PROCESSING_DELAY_MS ?? '8000' };
