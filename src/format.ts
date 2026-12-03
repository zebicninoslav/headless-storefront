import type { Prices, CartTotals } from './api/types';

/** Store API prices are strings in minor units ("2900" → €29.00). */
export function money( value: string | number, c: Pick< Prices | CartTotals, 'currency_minor_unit' | 'currency_prefix' | 'currency_suffix' > ) {
	const n = Number( value ) / Math.pow( 10, c.currency_minor_unit );
	const formatted = new Intl.NumberFormat( 'en-US', {
		minimumFractionDigits: c.currency_minor_unit,
		maximumFractionDigits: c.currency_minor_unit,
	} ).format( n );
	return `${ c.currency_prefix }${ formatted }${ c.currency_suffix }`;
}

/** Store API returns HTML descriptions; strip tags for short previews. */
export const plain = ( html: string ) => html.replace( /<[^>]+>/g, '' ).trim();
