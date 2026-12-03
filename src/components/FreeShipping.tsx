import type { Cart } from '../api';
import { money } from '../format';

const THRESHOLD = 6000; // minor units (€60.00)

export function FreeShipping( { cart }: { cart: Cart } ) {
	const total = Number( cart.totals.total_items );
	const left = Math.max( 0, THRESHOLD - total );
	const pct = Math.min( 100, Math.round( ( total / THRESHOLD ) * 100 ) );
	return (
		<div className={ 'ship' + ( left === 0 ? ' is-done' : '' ) }>
			<p aria-live="polite">
				{ left === 0 ? (
					'You’ve unlocked free shipping.'
				) : (
					<>
						Add <strong>{ money( left, cart.totals ) }</strong> for free shipping
					</>
				) }
			</p>
			<div className="ship__track" role="progressbar" aria-valuenow={ pct } aria-valuemin={ 0 } aria-valuemax={ 100 } aria-label="Progress to free shipping">
				<span style={ { width: pct + '%' } } />
			</div>
		</div>
	);
}
