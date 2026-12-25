import type { Config } from '../../types/config';
import type { Settings } from '../../types/settings';

import { withIntegrationFallback } from './integrationFallback';

const CLIENT_ID = 'c1f2d1c5-2aed-4f05-8314-74d4b3a19aca';
const ASSET_ID = 3706465;

const createConfig = (id: string, integrations: Config['integrations']) => ({ id, integrations } as Config);

const createSettings = (settings: Partial<Settings>) => ({ defaultConfigSource: 'sjnauesy', ...settings } as Settings);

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

  test('uses the IDs from the ini file before the built-in ones', () => {
    const settings = createSettings({ inplayerClientId: 'ini-client', inplayerAssetId: '456' });

    expect(withIntegrationFallback(createConfig('sjnauesy', {}), settings).integrations.jwp).toEqual({
      clientId: 'ini-client',
      assetId: 456,
      useSandbox: false,
    });
  });

  test('uses the built-in IDs when the ini file has no usable values', () => {
    const expected = { clientId: CLIENT_ID, assetId: ASSET_ID, useSandbox: false };
    const bareKeys = { inplayerClientId: true, inplayerAssetId: true } as unknown as Partial<Settings>;

    [{}, { inplayerClientId: '', inplayerAssetId: '' }, { inplayerAssetId: 'abc' }, bareKeys].forEach((values) => {
      expect(withIntegrationFallback(createConfig('sjnauesy', {}), createSettings(values)).integrations.jwp).toEqual(expected);
    });
  });

  test('never combines the built-in asset ID with another client ID', () => {
    const config = createConfig('sjnauesy', {});

    expect(withIntegrationFallback(config, createSettings({ inplayerClientId: 'ini-client' })).integrations.jwp?.assetId).toBeNull();
    expect(withIntegrationFallback(config, createSettings({ inplayerAssetId: '456' })).integrations.jwp).toMatchObject({ clientId: CLIENT_ID, assetId: 456 });
  });

  test('keeps the values from the dashboard when the ini file has IDs too', () => {
    const settings = createSettings({ inplayerClientId: 'ini-client', inplayerAssetId: '456' });
    const config = createConfig('sjnauesy', { jwp: { clientId: CLIENT_ID, assetId: 123, useSandbox: false } });

    expect(withIntegrationFallback(config, settings)).toBe(config);
  });

  test('uses the IDs from the ini file only for its default app config without another integration', () => {
    const values = { inplayerClientId: 'ini-client', inplayerAssetId: '456' };
    const otherConfig = createConfig('riskmjge', {});
    const cleengConfig = createConfig('sjnauesy', { cleeng: { id: 'cleeng-id' } });

    expect(withIntegrationFallback(otherConfig, createSettings(values))).toBe(otherConfig);
    expect(withIntegrationFallback(otherConfig, createSettings({ ...values, defaultConfigSource: 'riskmjge' })).integrations.jwp?.clientId).toBe('ini-client');
    expect(withIntegrationFallback(cleengConfig, createSettings(values))).toBe(cleengConfig);
  });
});
