import { useEffect, useState } from 'react';

/** Hash router: works on any static host (GitHub Pages) without server rewrites. */
export type Route =
	| { name: 'home'; category?: string }
	| { name: 'product'; slug: string }
	| { name: 'checkout' }
	| { name: 'order'; id: string }
	| { name: 'notfound' };

export function parse( hash: string ): Route {
	const path = hash.replace( /^#/, '' ) || '/';
	const parts = path.split( '/' ).filter( Boolean );
	if ( parts.length === 0 ) return { name: 'home' };
	if ( parts[ 0 ] === 'shop' ) return { name: 'home', category: parts[ 1 ] };
	if ( parts[ 0 ] === 'product' && parts[ 1 ] ) return { name: 'product', slug: parts[ 1 ] };
	if ( parts[ 0 ] === 'checkout' ) return { name: 'checkout' };
	if ( parts[ 0 ] === 'order' && parts[ 1 ] ) return { name: 'order', id: parts[ 1 ] };
	return { name: 'notfound' };
}

export const href = ( path: string ) => '#' + path;

export function navigate( path: string ) {
	window.location.hash = path;
}

export function useRoute() {
	const [ route, setRoute ] = useState< Route >( () => parse( window.location.hash ) );
	useEffect( () => {
		const on = () => {
			setRoute( parse( window.location.hash ) );
			window.scrollTo( { top: 0 } );
		};
		window.addEventListener( 'hashchange', on );
		return () => window.removeEventListener( 'hashchange', on );
	}, [] );
	return route;
}
