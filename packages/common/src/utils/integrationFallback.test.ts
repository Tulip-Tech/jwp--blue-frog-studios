import type { Config } from '../../types/config';
import type { Settings } from '../../types/settings';

import { getPackageIds, withIntegrationFallback } from './integrationFallback';

const createConfig = (id: string, integrations: Config['integrations']) => ({ id, integrations } as Config);

const createSettings = (settings: Partial<Settings> = {}) =>
  ({ defaultConfigSource: 'config01', inplayerClientId: 'ini-client', inplayerAssetId: '456', ...settings } as Settings);

describe('withIntegrationFallback', () => {
  test('uses the IDs from the ini file when the dashboard wiped the integration', () => {
    const expected = { clientId: 'ini-client', assetId: 456, useSandbox: false };
    const wiped = { jwp: { clientId: null, assetId: null, useSandbox: true } };

    expect(withIntegrationFallback(createConfig('config01', {}), createSettings()).integrations.jwp).toEqual(expected);
    expect(withIntegrationFallback(createConfig('config01', wiped), createSettings()).integrations.jwp).toEqual(expected);
  });

  test('fills in only the asset ID when the dashboard still has the same client ID', () => {
    const config = createConfig('config01', { jwp: { clientId: 'ini-client', assetId: null, useSandbox: true } });

    expect(withIntegrationFallback(config, createSettings()).integrations.jwp).toEqual({ clientId: 'ini-client', assetId: 456, useSandbox: true });
  });

  test('keeps the values from the dashboard', () => {
    const sameAccount = createConfig('config01', { jwp: { clientId: 'ini-client', assetId: 123, useSandbox: false } });
    const otherAccount = createConfig('config01', { jwp: { clientId: 'other-client', assetId: null, useSandbox: false } });

    expect(withIntegrationFallback(sameAccount, createSettings()).integrations.jwp?.assetId).toBe(123);
    expect(withIntegrationFallback(otherAccount, createSettings())).toBe(otherAccount);
  });

  test('changes nothing when the ini file has no client ID', () => {
    const config = createConfig('config01', {});
    const bareKey = true as unknown as string;

    expect(withIntegrationFallback(config)).toBe(config);
    [undefined, '', bareKey].forEach((inplayerClientId) => {
      expect(withIntegrationFallback(config, createSettings({ inplayerClientId }))).toBe(config);
    });
  });

  test('leaves the asset ID empty when the ini file has no valid one', () => {
    [undefined, '', 'abc'].forEach((inplayerAssetId) => {
      expect(withIntegrationFallback(createConfig('config01', {}), createSettings({ inplayerAssetId })).integrations.jwp?.assetId).toBeNull();
    });
  });

  test('ignores other app configs and configs with another integration', () => {
    const otherConfig = createConfig('config02', {});
    const cleengConfig = createConfig('config01', { cleeng: { id: 'cleeng-id' } });

    expect(withIntegrationFallback(otherConfig, createSettings())).toBe(otherConfig);
    expect(withIntegrationFallback(cleengConfig, createSettings())).toBe(cleengConfig);
  });
});

describe('getPackageIds', () => {
  test('reads the comma separated IDs from the ini file', () => {
    expect(getPackageIds(createSettings({ inplayerPackageIds: '11, 22,33' }))).toEqual([11, 22, 33]);
    expect(getPackageIds(createSettings({ inplayerPackageIds: '11' }))).toEqual([11]);
  });

  test('returns no IDs when there are no valid values', () => {
    expect(getPackageIds()).toEqual([]);
    ['', 'abc', true as unknown as string].forEach((inplayerPackageIds) => {
      expect(getPackageIds(createSettings({ inplayerPackageIds }))).toEqual([]);
    });
  });
});
