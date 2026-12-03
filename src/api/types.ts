/**
 * Types mirror the WooCommerce Store API (wc/store/v1) response shapes,
 * so the UI works identically against the real API and the demo data.
 */
export interface Prices {
	price: string; // minor units, e.g. "2900" = 29.00
	regular_price: string;
	sale_price: string;
	currency_code: string;
	currency_symbol: string;
	currency_minor_unit: number;
	currency_prefix: string;
	currency_suffix: string;
}

export interface Image {
	id: number;
	src: string;
	thumbnail?: string;
	alt: string;
}

export interface Category {
	id: number;
	name: string;
	slug: string;
	count?: number;
}

export interface Product {
	id: number;
	name: string;
	slug: string;
	short_description: string;
	description: string;
	prices: Prices;
	images: Image[];
	categories: Category[];
	on_sale: boolean;
	is_in_stock: boolean;
	average_rating: string;
}

export interface CartItem {
	key: string;
	id: number;
	name: string;
	quantity: number;
	images: Image[];
	prices: Prices;
	totals: { line_total: string; currency_minor_unit: number };
}

export interface CartTotals {
	total_items: string;
	total_price: string;
	total_shipping: string | null;
	currency_minor_unit: number;
	currency_symbol: string;
	currency_prefix: string;
	currency_suffix: string;
}

export interface Cart {
	items: CartItem[];
	items_count: number;
	totals: CartTotals;
}

export interface Address {
	first_name: string;
	last_name: string;
	address_1: string;
	city: string;
	postcode: string;
	country: string;
	email?: string;
	phone?: string;
}

export interface Order {
	order_id: number;
	status: string;
	total: string;
}

export interface ProductQuery {
	category?: string;
	search?: string;
	orderby?: 'date' | 'price' | 'popularity' | 'title';
	order?: 'asc' | 'desc';
}

/** Everything the storefront needs from a backend. */
export interface StoreClient {
	readonly mode: 'live' | 'demo';
	getProducts( query?: ProductQuery ): Promise< Product[] >;
	getProduct( slug: string ): Promise< Product | null >;
	getCategories(): Promise< Category[] >;
	getCart(): Promise< Cart >;
	addItem( id: number, quantity: number ): Promise< Cart >;
	updateItem( key: string, quantity: number ): Promise< Cart >;
	removeItem( key: string ): Promise< Cart >;
	checkout( address: Address, note: string ): Promise< Order >;
}
