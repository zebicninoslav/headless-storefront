import { MockClient } from './mock';
import { StoreApiClient } from './storeApi';
import type { StoreClient } from './types';

/**
 * Point the storefront at a WooCommerce site by setting STORE_URL in
 * index.html (window.STORE_URL) or at build time (npm run build -- --store=https://…).
 * Empty = demo mode.
 */
declare global {
	interface Window {
		STORE_URL?: string;
	}
}

const url = ( window.STORE_URL || '' ).trim();
export const client: StoreClient = url ? new StoreApiClient( url ) : new MockClient();
export * from './types';
