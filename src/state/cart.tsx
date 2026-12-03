import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { client, type Cart } from '../api';

interface CartState {
	cart: Cart | null;
	open: boolean;
	busy: boolean;
	toast: string;
	setOpen: ( v: boolean ) => void;
	add: ( id: number, qty?: number, name?: string ) => Promise< void >;
	update: ( key: string, qty: number ) => Promise< void >;
	remove: ( key: string ) => Promise< void >;
	refresh: () => Promise< void >;
	notify: ( msg: string ) => void;
}

const Ctx = createContext< CartState | null >( null );

export function CartProvider( { children }: { children: ReactNode } ) {
	const [ cart, setCart ] = useState< Cart | null >( null );
	const [ open, setOpen ] = useState( false );
	const [ busy, setBusy ] = useState( false );
	const [ toast, setToast ] = useState( '' );

	const notify = useCallback( ( msg: string ) => {
		setToast( msg );
		window.setTimeout( () => setToast( ( t ) => ( t === msg ? '' : t ) ), 2600 );
	}, [] );

	const run = useCallback(
		async ( fn: () => Promise< Cart > ) => {
			setBusy( true );
			try {
				setCart( await fn() );
			} catch ( e ) {
				notify( ( e as Error ).message || 'Something went wrong' );
			} finally {
				setBusy( false );
			}
		},
		[ notify ]
	);

	const refresh = useCallback( () => run( () => client.getCart() ), [ run ] );
	useEffect( () => {
		refresh();
	}, [ refresh ] );

	const add = useCallback(
		async ( id: number, qty = 1, name?: string ) => {
			await run( () => client.addItem( id, qty ) );
			setOpen( true );
			if ( name ) notify( `${ name } added to your cart` );
		},
		[ run, notify ]
	);

	// Optimistic quantity changes: the UI reacts instantly, the API confirms.
	const update = useCallback(
		async ( key: string, qty: number ) => {
			setCart( ( c ) => ( c ? { ...c, items: c.items.map( ( i ) => ( i.key === key ? { ...i, quantity: qty } : i ) ) } : c ) );
			await run( () => client.updateItem( key, qty ) );
		},
		[ run ]
	);

	const remove = useCallback(
		async ( key: string ) => {
			setCart( ( c ) => ( c ? { ...c, items: c.items.filter( ( i ) => i.key !== key ) } : c ) );
			await run( () => client.removeItem( key ) );
		},
		[ run ]
	);

	const value = useMemo( () => ( { cart, open, busy, toast, setOpen, add, update, remove, refresh, notify } ), [ cart, open, busy, toast, add, update, remove, refresh, notify ] );
	return <Ctx.Provider value={ value }>{ children }</Ctx.Provider>;
}

export function useCart() {
	const ctx = useContext( Ctx );
	if ( ! ctx ) throw new Error( 'useCart must be used inside CartProvider' );
	return ctx;
}
