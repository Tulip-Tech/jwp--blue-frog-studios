import type { Config, JWP } from '../../types/config';
import type { Settings } from '../../types/settings';

/**
 * InPlayer (JWP) integration values per app config id.
 *
 * Saving the app in the JWX dashboard can wipe the client ID and asset ID from the app config. Without a client ID there
 * is no integration, so nobody can sign in, the sign in/up buttons are hidden, and no prices are loaded.
 */
const JWP_INTEGRATION_FALLBACKS: Record<string, Required<JWP>> = {
  // BlueFrog+ production
  sjnauesy: {
    clientId: 'c1f2d1c5-2aed-4f05-8314-74d4b3a19aca',
    assetId: 3706465,
    useSandbox: false,
  },
};

/**
 * The IDs from the .ini file go before the built-in ones, but only for the default app config of that .ini file.
 */
const getFallback = (config: Config, settings?: Settings): JWP | undefined => {
  const builtIn: JWP | undefined = JWP_INTEGRATION_FALLBACKS[config.id || ''];

  if (!settings || config.id !== settings.defaultConfigSource) return builtIn;

  // the ini parser returns `true` for a key without a value
  const iniClientId = typeof settings.inplayerClientId === 'string' ? settings.inplayerClientId : '';
  const iniAssetId = parseInt(String(settings.inplayerAssetId), 10);
  const clientId = iniClientId || builtIn?.clientId;

  if (!clientId) return undefined;

  return {
    clientId,
    // the built-in asset ID only exists in the built-in InPlayer account
    assetId: iniAssetId || (clientId === builtIn?.clientId ? builtIn.assetId : null),
    useSandbox: false,
  };
};

/**
 * Fill in the JWP integration values that are missing from the app config. Values set in the dashboard always win.
 */
export const withIntegrationFallback = (config: Config, settings?: Settings): Config => {
  const fallback = getFallback(config, settings);
  const jwp = config.integrations?.jwp;

  // only one integration can be active at a time
  if (!fallback || config.integrations?.cleeng?.id) return config;

  // the dashboard points to a different InPlayer account, so our asset ID doesn't apply
  if (jwp?.clientId && jwp.clientId !== fallback.clientId) return config;

  return {
    ...config,
    integrations: {
      ...config.integrations,
      jwp: {
        clientId: fallback.clientId,
        assetId: jwp?.assetId || fallback.assetId,
        useSandbox: jwp?.clientId ? jwp.useSandbox : fallback.useSandbox,
      },
    },
  };
};
