import type { Prices } from '../api';
import { money } from '../format';

export function Price( { prices, onSale }: { prices: Prices; onSale?: boolean } ) {
	return (
		<span className="price">
			{ onSale && <del aria-label="Original price">{ money( prices.regular_price, prices ) }</del> }
			<span className={ onSale ? 'price__sale' : undefined }>{ money( prices.price, prices ) }</span>
		</span>
	);
}
