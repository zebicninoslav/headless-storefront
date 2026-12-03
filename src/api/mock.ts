/**
 * Demo client: same interface and data shapes as the Store API, backed by
 * local data and localStorage. Lets the storefront run on GitHub Pages with
 * no backend, while the UI code stays 100% identical.
 */
import type { Address, Cart, CartItem, Category, Order, Product, ProductQuery, StoreClient } from './types';

const CART_KEY = 'hs-demo-cart';
const delay = ( ms = 260 ) => new Promise( ( r ) => setTimeout( r, ms ) );

const currency = {
	currency_code: 'EUR',
	currency_symbol: '€',
	currency_minor_unit: 2,
	currency_prefix: '€',
	currency_suffix: '',
};

const categories: Category[] = [
	{ id: 1, name: 'Gliders', slug: 'gliders' },
	{ id: 2, name: 'Jerkbaits', slug: 'jerkbaits' },
];

type Seed = [ number, string, string, number, number | null, string, number, string ];
const seeds: Seed[] = [
	// id, name, image, price, sale, category, popularity, date
	[ 101, 'Glider 12 · River', 'product-glider-river.jpg', 34, null, 'gliders', 98, '2026-11-28' ],
	[ 102, 'Jerkbait 10 · Copper', 'product-jerk-copper.jpg', 29, 24, 'jerkbaits', 91, '2026-11-20' ],
	[ 103, 'Glider 14 · Night', 'product-glider-night.jpg', 38, null, 'gliders', 76, '2026-11-12' ],
	[ 104, 'Jerkbait 8 · Mist', 'product-jerk-mist.jpg', 27, null, 'jerkbaits', 64, '2026-11-05' ],
	[ 105, 'Glider 12 · Firetiger', 'product-glider-firetiger.jpg', 34, null, 'gliders', 88, '2026-12-01' ],
	[ 106, 'Jerkbait 10 · Perch', 'product-jerk-perch.jpg', 29, null, 'jerkbaits', 83, '2026-10-30' ],
	[ 107, 'Glider 10 · Ghost', 'product-glider-ghost.jpg', 31, 26, 'gliders', 57, '2026-10-21' ],
	[ 108, 'Jerkbait 12 · Blood', 'product-jerk-blood.jpg', 32, null, 'jerkbaits', 70, '2026-10-15' ],
];

const minor = ( n: number ) => String( Math.round( n * 100 ) );

const products: ( Product & { _pop: number; _date: string } )[] = seeds.map( ( [ id, name, img, price, sale, cat, pop, date ] ) => ( {
	id,
	name,
	slug: name.toLowerCase().replace( /[^a-z0-9]+/g, '-' ).replace( /(^-|-$)/g, '' ),
	short_description: '<p>Hand-carved from linden, through-wired and finished with two coats of lacquer. River-tested before it reaches the shop.</p>',
	description:
		'<p>A slow, wide action that triggers following fish. Every piece is made by hand in small batches, so no two are exactly alike.</p><ul><li>Through-wired, eye to tail</li><li>Sealed before painting</li><li>3D eyes, two coats of lacquer</li></ul>',
	prices: { ...currency, price: minor( sale ?? price ), regular_price: minor( price ), sale_price: minor( sale ?? price ) },
	images: [ { id, src: `images/${ img }`, alt: name } ],
	categories: categories.filter( ( c ) => c.slug === cat ),
	on_sale: sale !== null,
	is_in_stock: true,
	average_rating: '0',
	_pop: pop,
	_date: date,
} ) );

function emptyCart(): Cart {
	return { items: [], items_count: 0, totals: { ...currency, total_items: '0', total_price: '0', total_shipping: null } };
}

function load(): CartItem[] {
	try {
		return JSON.parse( localStorage.getItem( CART_KEY ) || '[]' );
	} catch {
		return [];
	}
}

function build( items: CartItem[] ): Cart {
	localStorage.setItem( CART_KEY, JSON.stringify( items ) );
	const total = items.reduce( ( sum, i ) => sum + Number( i.prices.price ) * i.quantity, 0 );
	return {
		items,
		items_count: items.reduce( ( n, i ) => n + i.quantity, 0 ),
		totals: { ...emptyCart().totals, total_items: String( total ), total_price: String( total ) },
	};
}

export class MockClient implements StoreClient {
	readonly mode = 'demo' as const;

	async getProducts( q: ProductQuery = {} ) {
		await delay();
		let list = products.slice();
		if ( q.category ) list = list.filter( ( p ) => p.categories.some( ( c ) => c.slug === q.category ) );
		if ( q.search ) {
			const s = q.search.toLowerCase();
			list = list.filter( ( p ) => p.name.toLowerCase().includes( s ) );
		}
		const dir = q.order === 'asc' ? 1 : -1;
		const by = q.orderby || 'date';
		list.sort( ( a, b ) => {
			if ( by === 'price' ) return ( Number( a.prices.price ) - Number( b.prices.price ) ) * dir;
			if ( by === 'popularity' ) return ( a._pop - b._pop ) * dir;
			if ( by === 'title' ) return a.name.localeCompare( b.name ) * dir;
			return a._date.localeCompare( b._date ) * dir;
		} );
		return list;
	}

	async getProduct( slug: string ) {
		await delay( 180 );
		return products.find( ( p ) => p.slug === slug ) || null;
	}

	async getCategories() {
		return categories;
	}

	async getCart() {
		return build( load() );
	}

	async addItem( id: number, quantity: number ) {
		await delay( 220 );
		const p = products.find( ( x ) => x.id === id );
		if ( ! p ) throw new Error( 'Product not found' );
		const items = load();
		const existing = items.find( ( i ) => i.id === id );
		if ( existing ) {
			existing.quantity += quantity;
		} else {
			items.push( {
				key: 'k' + id,
				id,
				name: p.name,
				quantity,
				images: p.images,
				prices: p.prices,
				totals: { line_total: '0', currency_minor_unit: 2 },
			} );
		}
		return build( items );
	}

	async updateItem( key: string, quantity: number ) {
		await delay( 150 );
		const items = load().map( ( i ) => ( i.key === key ? { ...i, quantity } : i ) ).filter( ( i ) => i.quantity > 0 );
		return build( items );
	}

	async removeItem( key: string ) {
		await delay( 150 );
		return build( load().filter( ( i ) => i.key !== key ) );
	}

	async checkout( _address: Address, _note: string ): Promise< Order > {
		await delay( 700 );
		const cart = build( load() );
		const order = { order_id: Math.floor( 1000 + Math.random() * 9000 ), status: 'processing', total: cart.totals.total_price };
		localStorage.removeItem( CART_KEY );
		return order;
	}
}
