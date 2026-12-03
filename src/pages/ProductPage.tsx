import { useEffect, useState } from 'react';
import { client, type Product } from '../api';
import { href } from '../router';
import { useCart } from '../state/cart';
import { Price } from '../components/Price';
import { ProductCard } from '../components/ProductCard';

export function ProductPage( { slug }: { slug: string } ) {
	const [ product, setProduct ] = useState< Product | null | undefined >( undefined );
	const [ related, setRelated ] = useState< Product[] >( [] );
	const [ qty, setQty ] = useState( 1 );
	const { add, busy } = useCart();

	useEffect( () => {
		setProduct( undefined );
		setQty( 1 );
		client.getProduct( slug ).then( ( p ) => {
			setProduct( p );
			if ( p ) {
				document.title = `${ p.name } · Drina Supply`;
				client.getProducts( { category: p.categories[ 0 ]?.slug } ).then( ( list ) => setRelated( list.filter( ( x ) => x.id !== p.id ).slice( 0, 4 ) ) );
			}
		} );
	}, [ slug ] );

	if ( product === undefined ) {
		return (
			<div className="wrap pdp pdp--loading" aria-busy="true">
				<div className="sk pdp__media" />
				<div>
					<div className="sk sk--line" />
					<div className="sk sk--line sk--short" />
				</div>
			</div>
		);
	}
	if ( product === null ) {
		return (
			<div className="wrap empty-state">
				<h1>Product not found</h1>
				<a className="btn btn--primary" href={ href( '/' ) }>
					Back to the shop
				</a>
			</div>
		);
	}

	const cat = product.categories[ 0 ];
	return (
		<>
			<div className="wrap">
				<nav className="crumbs" aria-label="Breadcrumb">
					<a href={ href( '/' ) }>Shop</a>
					{ cat && (
						<>
							<span aria-hidden="true">/</span>
							<a href={ href( '/shop/' + cat.slug ) }>{ cat.name }</a>
						</>
					) }
				</nav>
			</div>
			<div className="wrap pdp">
				<div className="pdp__media">
					<img src={ product.images[ 0 ]?.src } alt={ product.images[ 0 ]?.alt || product.name } width={ 900 } height={ 900 } />
					{ product.on_sale && <span className="badge">Sale</span> }
				</div>
				<div className="pdp__info">
					<h1>{ product.name }</h1>
					<p className="pdp__price">
						<Price prices={ product.prices } onSale={ product.on_sale } />
					</p>
					<div className="rich" dangerouslySetInnerHTML={ { __html: product.short_description } } />
					<div className="pdp__buy">
						<div className="qty qty--lg">
							<button type="button" onClick={ () => setQty( Math.max( 1, qty - 1 ) ) } aria-label="Decrease quantity">
								−
							</button>
							<span aria-live="polite">{ qty }</span>
							<button type="button" onClick={ () => setQty( qty + 1 ) } aria-label="Increase quantity">
								+
							</button>
						</div>
						<button type="button" className="btn btn--primary btn--grow" disabled={ busy || ! product.is_in_stock } onClick={ () => add( product.id, qty, product.name ) }>
							{ product.is_in_stock ? 'Add to cart' : 'Out of stock' }
						</button>
					</div>
					<ul className="perks">
						<li>Ships next working day</li>
						<li>Free shipping over €60</li>
						<li>30-day returns</li>
					</ul>
					<details className="more" open>
						<summary>Details</summary>
						<div className="rich" dangerouslySetInnerHTML={ { __html: product.description } } />
					</details>
				</div>
			</div>
			{ related.length > 0 && (
				<section className="wrap related">
					<h2>You might also like</h2>
					<div className="grid">
						{ related.map( ( p, i ) => (
							<ProductCard key={ p.id } product={ p } index={ i } />
						) ) }
					</div>
				</section>
			) }
		</>
	);
}
