import type { Settings } from '../../../../types/settings';
import { useConfigStore } from '../../../stores/ConfigStore';

import type JWPAccountService from './JWPAccountService';
import type JWPAPIService from './JWPAPIService';
import JWPSubscriptionService from './JWPSubscriptionService';

const ASSET_ID = 1;
const PACKAGE_ID = 22;

const access = { expires_at: 1800000000, item: { id: ASSET_ID, title: 'App' } };
const subscription = {
  item_id: PACKAGE_ID,
  subscription_id: 'sub-1',
  item_title: 'Monthly',
  unsubscribe_url: 'https://unsubscribe',
  access_type: { period: 'month' },
};

const createService = () => {
  const get = vi.fn(async (path: string) => (path === '/subscriptions' ? { collection: [subscription] } : access));

  return new JWPSubscriptionService({ assetId: ASSET_ID } as JWPAccountService, { get } as unknown as JWPAPIService);
};

describe('JWPSubscriptionService', () => {
  test('finds the subscription with the package IDs from the ini file', async () => {
    useConfigStore.setState({ settings: { inplayerPackageIds: `11,${PACKAGE_ID}` } as Settings });

    const result = await createService().getActiveSubscription({ customerId: '1' });

    expect(result).toMatchObject({ subscriptionId: 'sub-1', unsubscribeUrl: 'https://unsubscribe' });
  });

  test('shows granted access when the package ID is not in the ini file', async () => {
    useConfigStore.setState({ settings: {} as Settings });

    const result = await createService().getActiveSubscription({ customerId: '1' });

    expect(result).toMatchObject({ subscriptionId: '', period: 'granted' });
  });
});
