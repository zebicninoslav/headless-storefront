import { useEffect, useRef } from 'react';
import { useCart } from '../state/cart';
import { money } from '../format';
import { href, navigate } from '../router';
import { FreeShipping } from './FreeShipping';

export function CartDrawer() {
	const { cart, open, setOpen, update, remove, busy } = useCart();
	const panel = useRef< HTMLDivElement >( null );
	const lastFocus = useRef< HTMLElement | null >( null );

	// Focus management, Escape to close, focus trap.
	useEffect( () => {
		if ( ! open ) return;
		lastFocus.current = document.activeElement as HTMLElement;
		panel.current?.querySelector< HTMLElement >( 'button, a' )?.focus();
		const onKey = ( e: KeyboardEvent ) => {
			if ( e.key === 'Escape' ) setOpen( false );
			if ( e.key === 'Tab' && panel.current ) {
				const els = panel.current.querySelectorAll< HTMLElement >( 'a, button:not([disabled]), input' );
				const first = els[ 0 ];
				const last = els[ els.length - 1 ];
				if ( e.shiftKey && document.activeElement === first ) {
					e.preventDefault();
					last.focus();
				} else if ( ! e.shiftKey && document.activeElement === last ) {
					e.preventDefault();
					first.focus();
				}
			}
		};
		document.addEventListener( 'keydown', onKey );
		document.body.style.overflow = 'hidden';
		return () => {
			document.removeEventListener( 'keydown', onKey );
			document.body.style.overflow = '';
			lastFocus.current?.focus();
		};
	}, [ open, setOpen ] );

	const items = cart?.items || [];

	return (
		<div className={ 'drawer' + ( open ? ' is-open' : '' ) } aria-hidden={ ! open }>
			<div className="drawer__backdrop" onClick={ () => setOpen( false ) } />
			<div className="drawer__panel" ref={ panel } role="dialog" aria-modal="true" aria-label="Shopping cart">
				<header className="drawer__head">
					<h2>Your cart { cart && cart.items_count > 0 && <span>({ cart.items_count })</span> }</h2>
					<button type="button" className="icon-btn" onClick={ () => setOpen( false ) } aria-label="Close cart">
						<svg viewBox="0 0 24 24" aria-hidden="true">
							<path d="M6 6l12 12M18 6 6 18" />
						</svg>
					</button>
				</header>

				{ cart && items.length > 0 && <FreeShipping cart={ cart } /> }

				<div className="drawer__items">
					{ items.length === 0 && (
						<div className="drawer__empty">
							<p>Your cart is empty.</p>
							<a className="btn btn--ghost" href={ href( '/' ) } onClick={ () => setOpen( false ) }>
								Browse the shop
							</a>
						</div>
					) }
					{ items.map( ( item ) => (
						<div className="line" key={ item.key }>
							<img src={ item.images[ 0 ]?.thumbnail || item.images[ 0 ]?.src } alt="" width={ 72 } height={ 72 } />
							<div className="line__info">
								<p className="line__name">{ item.name }</p>
								<p className="line__price">{ money( item.prices.price, item.prices ) }</p>
								<div className="qty" aria-label={ `Quantity for ${ item.name }` }>
									<button type="button" onClick={ () => update( item.key, Math.max( 1, item.quantity - 1 ) ) } aria-label="Decrease quantity" disabled={ item.quantity <= 1 }>
										−
									</button>
									<span aria-live="polite">{ item.quantity }</span>
									<button type="button" onClick={ () => update( item.key, item.quantity + 1 ) } aria-label="Increase quantity">
										+
									</button>
								</div>
							</div>
							<button type="button" className="line__remove" onClick={ () => remove( item.key ) } aria-label={ `Remove ${ item.name }` }>
								Remove
							</button>
						</div>
					) ) }
				</div>

				{ cart && items.length > 0 && (
					<footer className="drawer__foot">
						<div className="drawer__total">
							<span>Subtotal</span>
							<strong>{ money( cart.totals.total_items, cart.totals ) }</strong>
						</div>
						<button
							type="button"
							className="btn btn--primary btn--block"
							disabled={ busy }
							onClick={ () => {
								setOpen( false );
								navigate( '/checkout' );
							} }
						>
							Checkout
						</button>
					</footer>
				) }
			</div>
		</div>
	);
}
