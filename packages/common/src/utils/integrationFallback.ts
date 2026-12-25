import type { Config } from '../../types/config';
import type { Settings } from '../../types/settings';

/**
 * Fill in the InPlayer (JWP) client ID and asset ID from the .ini file when they are missing from the app config.
 *
 * Saving the app in the JWX dashboard can wipe both IDs from the app config. Without a client ID there is no integration,
 * so nobody can sign in, the sign in/up buttons are hidden, and no prices are loaded.
 *
 * Values set in the dashboard always win. The .ini values only apply to the default app config of that .ini file.
 */
export const withIntegrationFallback = (config: Config, settings?: Settings): Config => {
  // the ini parser returns `true` for a key without a value
  const clientId = typeof settings?.inplayerClientId === 'string' ? settings.inplayerClientId : '';
  const assetId = parseInt(String(settings?.inplayerAssetId), 10) || null;
  const jwp = config.integrations?.jwp;

  if (!clientId || config.id !== settings?.defaultConfigSource) return config;

  // only one integration can be active at a time
  if (config.integrations?.cleeng?.id) return config;

  // the dashboard points to a different InPlayer account, so the asset ID from the .ini file doesn't apply
  if (jwp?.clientId && jwp.clientId !== clientId) return config;

  return {
    ...config,
    integrations: {
      ...config.integrations,
      jwp: {
        clientId,
        assetId: jwp?.assetId || assetId,
        useSandbox: jwp?.clientId ? jwp.useSandbox : false,
      },
    },
  };
};

/**
 * The InPlayer package IDs from the .ini file (comma separated), used to recognise the subscription of a customer.
 */
export const getPackageIds = (settings?: Settings): number[] =>
  String(settings?.inplayerPackageIds ?? '')
    .split(',')
    .map((id) => parseInt(id, 10))
    .filter(Boolean);
