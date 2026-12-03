/**
 * Live client for the WooCommerce Store API.
 *
 * Headless carts are identified with the `Cart-Token` header (no cookies),
 * which WooCommerce returns on the first cart request. The companion
 * "Headless Bridge" plugin allows this origin via CORS.
 */
import type { Address, Cart, Category, Order, Product, ProductQuery, StoreClient } from './types';

const TOKEN_KEY = 'hs-cart-token';

export class StoreApiClient implements StoreClient {
	readonly mode = 'live' as const;
	private base: string;

	constructor( storeUrl: string ) {
		this.base = storeUrl.replace( /\/$/, '' ) + '/wp-json/wc/store/v1';
	}

	private async request< T >( path: string, init: RequestInit = {} ): Promise< T > {
		const headers: Record< string, string > = { 'Content-Type': 'application/json' };
		const token = localStorage.getItem( TOKEN_KEY );
		if ( token ) {
			headers[ 'Cart-Token' ] = token;
		}
		const res = await fetch( this.base + path, { ...init, headers: { ...headers, ...( init.headers as object ) } } );
		const nextToken = res.headers.get( 'Cart-Token' );
		if ( nextToken ) {
			localStorage.setItem( TOKEN_KEY, nextToken );
		}
		const body = await res.json().catch( () => ( {} ) );
		if ( ! res.ok ) {
			throw new Error( ( body && body.message ) || `Request failed (${ res.status })` );
		}
		return body as T;
	}

	getProducts( q: ProductQuery = {} ) {
		const params = new URLSearchParams( { per_page: '24' } );
		if ( q.category ) params.set( 'category', q.category );
		if ( q.search ) params.set( 'search', q.search );
		if ( q.orderby ) params.set( 'orderby', q.orderby );
		if ( q.order ) params.set( 'order', q.order );
		return this.request< Product[] >( '/products?' + params );
	}

	async getProduct( slug: string ) {
		const list = await this.request< Product[] >( '/products?slug=' + encodeURIComponent( slug ) );
		return list[ 0 ] || null;
	}

	getCategories() {
		return this.request< Category[] >( '/products/categories?hide_empty=true' );
	}

	getCart() {
		return this.request< Cart >( '/cart' );
	}

	addItem( id: number, quantity: number ) {
		return this.request< Cart >( '/cart/add-item', { method: 'POST', body: JSON.stringify( { id, quantity } ) } );
	}

	updateItem( key: string, quantity: number ) {
		return this.request< Cart >( '/cart/update-item', { method: 'POST', body: JSON.stringify( { key, quantity } ) } );
	}

	removeItem( key: string ) {
		return this.request< Cart >( '/cart/remove-item', { method: 'POST', body: JSON.stringify( { key } ) } );
	}

	async checkout( address: Address, note: string ) {
		const res = await this.request< { order_id: number; status: string; payment_result?: unknown } >( '/checkout', {
			method: 'POST',
			body: JSON.stringify( {
				billing_address: address,
				shipping_address: address,
				customer_note: note,
				payment_method: 'cod',
			} ),
		} );
		localStorage.removeItem( TOKEN_KEY );
		return { order_id: res.order_id, status: res.status, total: '' };
	}
}
