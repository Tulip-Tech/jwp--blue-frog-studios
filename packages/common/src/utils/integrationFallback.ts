import type { Config, JWP } from '../../types/config';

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
 * Fill in the JWP integration values that are missing from the app config. Values set in the dashboard always win.
 */
export const withIntegrationFallback = (config: Config): Config => {
  const fallback = JWP_INTEGRATION_FALLBACKS[config.id || ''];
  const jwp = config.integrations?.jwp;

  if (!fallback) return config;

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
