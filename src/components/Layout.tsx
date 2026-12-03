import { client } from '../api';
import { href } from '../router';
import { useCart } from '../state/cart';

export function Header() {
	const { cart, setOpen } = useCart();
	const count = cart?.items_count || 0;
	return (
		<header className="header">
			<div className="wrap header__inner">
				<a className="logo" href={ href( '/' ) }>
					Drina<span>Supply</span>
				</a>
				<nav className="nav" aria-label="Main">
					<a href={ href( '/' ) }>Shop</a>
					<a href={ href( '/shop/gliders' ) }>Gliders</a>
					<a href={ href( '/shop/jerkbaits' ) }>Jerkbaits</a>
				</nav>
				<button type="button" className="cart-btn" onClick={ () => setOpen( true ) } aria-label={ `Open cart, ${ count } items` }>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z" />
						<path d="M9 7a3 3 0 0 1 6 0" />
					</svg>
					<span className="cart-btn__count" key={ count }>
						{ count }
					</span>
				</button>
			</div>
		</header>
	);
}

export function Footer() {
	return (
		<footer className="footer">
			<div className="wrap footer__inner">
				<p>
					<strong>Headless WooCommerce storefront</strong> · React 19 + TypeScript on the WooCommerce Store API
				</p>
				<p className="footer__mode">
					<span className={ 'dot dot--' + client.mode } />
					{ client.mode === 'live' ? 'Live: connected to a WooCommerce store' : 'Demo mode: sample data, nothing is charged' }
					{ ' · ' }
					<a href="https://github.com/zebicninoslav/headless-storefront" target="_blank" rel="noopener">
						View the code ↗
					</a>
				</p>
			</div>
		</footer>
	);
}

export function Toast() {
	const { toast } = useCart();
	return (
		<div className={ 'toast' + ( toast ? ' is-visible' : '' ) } role="status" aria-live="polite">
			{ toast }
		</div>
	);
}
