import type { Config } from '../../types/config';

import { withIntegrationFallback } from './integrationFallback';

const CLIENT_ID = 'c1f2d1c5-2aed-4f05-8314-74d4b3a19aca';
const ASSET_ID = 3706465;

const createConfig = (id: string, integrations: Config['integrations']) => ({ id, integrations } as Config);

describe('withIntegrationFallback', () => {
  test('fills in the client and asset ID when the dashboard wiped the integration', () => {
    const expected = { clientId: CLIENT_ID, assetId: ASSET_ID, useSandbox: false };

    expect(withIntegrationFallback(createConfig('sjnauesy', {})).integrations.jwp).toEqual(expected);
    expect(withIntegrationFallback(createConfig('sjnauesy', { jwp: { clientId: null, assetId: null, useSandbox: true } })).integrations.jwp).toEqual(expected);
  });

  test('fills in only the asset ID when the client ID is still set', () => {
    const config = createConfig('sjnauesy', { jwp: { clientId: CLIENT_ID, assetId: null, useSandbox: false } });

    expect(withIntegrationFallback(config).integrations.jwp).toEqual({ clientId: CLIENT_ID, assetId: ASSET_ID, useSandbox: false });
  });

  test('keeps the values from the dashboard', () => {
    const sameAccount = createConfig('sjnauesy', { jwp: { clientId: CLIENT_ID, assetId: 123, useSandbox: false } });
    const otherAccount = createConfig('sjnauesy', { jwp: { clientId: 'other-client', assetId: null, useSandbox: false } });

    expect(withIntegrationFallback(sameAccount).integrations.jwp?.assetId).toBe(123);
    expect(withIntegrationFallback(otherAccount)).toBe(otherAccount);
  });

  test('ignores other app configs', () => {
    const config = createConfig('riskmjge', {});

    expect(withIntegrationFallback(config)).toBe(config);
  });
});
