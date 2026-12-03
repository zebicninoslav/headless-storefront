import { useEffect, useState } from 'react';
import { client, type Category, type Product, type ProductQuery } from '../api';
import { href } from '../router';
import { CardSkeleton, ProductCard } from '../components/ProductCard';

const SORTS: Record< string, Pick< ProductQuery, 'orderby' | 'order' > > = {
	newest: { orderby: 'date', order: 'desc' },
	popular: { orderby: 'popularity', order: 'desc' },
	'price-asc': { orderby: 'price', order: 'asc' },
	'price-desc': { orderby: 'price', order: 'desc' },
};

export function Home( { category }: { category?: string } ) {
	const [ products, setProducts ] = useState< Product[] | null >( null );
	const [ categories, setCategories ] = useState< Category[] >( [] );
	const [ sort, setSort ] = useState( 'newest' );
	const [ search, setSearch ] = useState( '' );
	const [ query, setQuery ] = useState( '' );
	const [ error, setError ] = useState( '' );

	useEffect( () => {
		client.getCategories().then( setCategories ).catch( () => {} );
	}, [] );

	// Debounce search input.
	useEffect( () => {
		const t = setTimeout( () => setQuery( search.trim() ), 250 );
		return () => clearTimeout( t );
	}, [ search ] );

	useEffect( () => {
		let live = true;
		setProducts( null );
		setError( '' );
		client
			.getProducts( { category, search: query || undefined, ...SORTS[ sort ] } )
			.then( ( p ) => live && setProducts( p ) )
			.catch( ( e ) => live && setError( e.message ) );
		return () => {
			live = false;
		};
	}, [ category, sort, query ] );

	const active = categories.find( ( c ) => c.slug === category );

	return (
		<>
			{ ! category && (
				<section className="hero">
					<img className="hero__img" src="images/hero-river.jpg" alt="" fetchPriority="high" />
					<div className="wrap hero__content">
						<h1>
							Lures made for <em>quiet water</em>.
						</h1>
						<p className="hero__lead">Hand-carved gliders and jerkbaits, built one at a time. Free shipping over €60.</p>
						<button type="button" className="btn btn--light" onClick={ () => document.getElementById( 'shop' )?.scrollIntoView( { behavior: 'smooth' } ) }>
							Shop the collection
						</button>
					</div>
				</section>
			) }

			<section className="wrap shop" id="shop">
				<div className="shop__head">
					<div>
						<p className="eyebrow">{ active ? 'Category' : 'The collection' }</p>
						<h2>{ active ? active.name : 'All lures' }</h2>
					</div>
					<div className="filters">
						<div className="chips" role="list">
							<a role="listitem" className={ 'chip' + ( ! category ? ' is-active' : '' ) } href={ href( '/' ) } aria-current={ ! category ? 'page' : undefined }>
								All
							</a>
							{ categories.map( ( c ) => (
								<a role="listitem" key={ c.id } className={ 'chip' + ( c.slug === category ? ' is-active' : '' ) } href={ href( '/shop/' + c.slug ) } aria-current={ c.slug === category ? 'page' : undefined }>
									{ c.name }
								</a>
							) ) }
						</div>
						<label className="search">
							<span className="sr-only">Search products</span>
							<input type="search" placeholder="Search…" value={ search } onChange={ ( e ) => setSearch( e.target.value ) } />
						</label>
						<label className="select">
							<span className="sr-only">Sort by</span>
							<select value={ sort } onChange={ ( e ) => setSort( e.target.value ) }>
								<option value="newest">Newest</option>
								<option value="popular">Most popular</option>
								<option value="price-asc">Price: low to high</option>
								<option value="price-desc">Price: high to low</option>
							</select>
						</label>
					</div>
				</div>

				{ error && <p className="notice">{ error }</p> }

				<div className="grid" aria-busy={ ! products }>
					{ ! products && Array.from( { length: 8 }, ( _, i ) => <CardSkeleton key={ i } /> ) }
					{ products?.map( ( p, i ) => <ProductCard key={ p.id } product={ p } index={ i } /> ) }
				</div>
				{ products && products.length === 0 && <p className="notice">No products match “{ query }”.</p> }
			</section>
		</>
	);
}
