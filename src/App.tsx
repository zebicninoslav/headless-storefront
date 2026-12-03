import { useEffect } from 'react';
import { useRoute } from './router';
import { CartProvider } from './state/cart';
import { Header, Footer, Toast } from './components/Layout';
import { CartDrawer } from './components/CartDrawer';
import { Home } from './pages/Home';
import { ProductPage } from './pages/ProductPage';
import { Checkout, OrderReceived } from './pages/Checkout';

function Page() {
	const route = useRoute();
	useEffect( () => {
		if ( route.name !== 'product' ) document.title = 'Drina Supply · Headless WooCommerce storefront';
	}, [ route ] );
	switch ( route.name ) {
		case 'home':
			return <Home category={ route.category } />;
		case 'product':
			return <ProductPage slug={ route.slug } />;
		case 'checkout':
			return <Checkout />;
		case 'order':
			return <OrderReceived id={ route.id } />;
		default:
			return (
				<div className="wrap empty-state">
					<h1>Page not found</h1>
					<a className="btn btn--primary" href="#/">
						Back to the shop
					</a>
				</div>
			);
	}
}

export default function App() {
	return (
		<CartProvider>
			<a
				className="skip"
				href="#/"
				onClick={ ( e ) => {
					// Hash routing owns the URL fragment, so move focus manually.
					e.preventDefault();
					document.getElementById( 'main' )?.focus();
				} }
			>
				Skip to content
			</a>
			<Header />
			<main id="main" tabIndex={ -1 }>
				<Page />
			</main>
			<Footer />
			<CartDrawer />
			<Toast />
		</CartProvider>
	);
}
