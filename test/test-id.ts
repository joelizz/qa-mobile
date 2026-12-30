import { $ } from '@wdio/globals';

export const byTestId = (id: string) => $(`[data-testid="${id}"]`);
