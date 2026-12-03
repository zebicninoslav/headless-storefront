import type { Product } from '../api';
import { href } from '../router';
import { useCart } from '../state/cart';
import { Price } from './Price';

export function ProductCard( { product, index = 0 }: { product: Product; index?: number } ) {
	const { add, busy } = useCart();
	const img = product.images[ 0 ];
	return (
		<article className="card" style={ { '--i': index } as React.CSSProperties }>
			<a className="card__media" href={ href( '/product/' + product.slug ) } aria-label={ product.name }>
				{ img && <img src={ img.thumbnail || img.src } alt={ img.alt || product.name } loading="lazy" decoding="async" width={ 600 } height={ 600 } /> }
				{ product.on_sale && <span className="badge">Sale</span> }
			</a>
			<div className="card__body">
				<h3 className="card__title">
					<a href={ href( '/product/' + product.slug ) }>{ product.name }</a>
				</h3>
				<Price prices={ product.prices } onSale={ product.on_sale } />
			</div>
			<button className="card__add" type="button" disabled={ busy || ! product.is_in_stock } onClick={ () => add( product.id, 1, product.name ) } aria-label={ `Add ${ product.name } to cart` }>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M12 5v14M5 12h14" />
				</svg>
			</button>
		</article>
	);
}

export function CardSkeleton() {
	return (
		<div className="card card--skeleton" aria-hidden="true">
			<div className="card__media sk" />
			<div className="sk sk--line" />
			<div className="sk sk--line sk--short" />
		</div>
	);
}
