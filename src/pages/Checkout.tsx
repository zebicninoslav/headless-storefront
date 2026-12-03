import { useState, type FormEvent } from 'react';
import { client, type Address } from '../api';
import { money } from '../format';
import { href, navigate } from '../router';
import { useCart } from '../state/cart';

const empty: Address = { first_name: '', last_name: '', address_1: '', city: '', postcode: '', country: 'RS', email: '', phone: '' };

export function Checkout() {
	const { cart, refresh, notify } = useCart();
	const [ form, setForm ] = useState< Address >( empty );
	const [ note, setNote ] = useState( '' );
	const [ placing, setPlacing ] = useState( false );
	const [ errors, setErrors ] = useState< Partial< Record< keyof Address, string > > >( {} );

	if ( ! cart ) return <div className="wrap empty-state" aria-busy="true" />;
	if ( cart.items.length === 0 ) {
		return (
			<div className="wrap empty-state">
				<h1>Your cart is empty</h1>
				<a className="btn btn--primary" href={ href( '/' ) }>
					Back to the shop
				</a>
			</div>
		);
	}

	const set = ( k: keyof Address ) => ( e: React.ChangeEvent< HTMLInputElement | HTMLSelectElement > ) => {
		setForm( { ...form, [ k ]: e.target.value } );
		// Clear the field's error as soon as the customer fixes it.
		if ( errors[ k ] ) setErrors( { ...errors, [ k ]: undefined } );
	};

	const validate = () => {
		const e: Partial< Record< keyof Address, string > > = {};
		( [ 'first_name', 'last_name', 'address_1', 'city', 'postcode' ] as const ).forEach( ( k ) => {
			if ( ! form[ k ].trim() ) e[ k ] = 'Required';
		} );
		if ( ! /^\S+@\S+\.\S+$/.test( form.email || '' ) ) e.email = 'Enter a valid email';
		setErrors( e );
		return Object.keys( e ).length === 0;
	};

	const submit = async ( ev: FormEvent ) => {
		ev.preventDefault();
		if ( ! validate() ) {
			document.querySelector< HTMLInputElement >( '[aria-invalid="true"]' )?.focus();
			return;
		}
		setPlacing( true );
		try {
			const order = await client.checkout( form, note );
			await refresh();
			navigate( '/order/' + order.order_id );
		} catch ( e ) {
			notify( ( e as Error ).message );
		} finally {
			setPlacing( false );
		}
	};

	const field = ( k: keyof Address, label: string, type = 'text', auto = '' ) => (
		<label className="field">
			<span>{ label }</span>
			<input type={ type } value={ form[ k ] || '' } onChange={ set( k ) } autoComplete={ auto } aria-invalid={ errors[ k ] ? 'true' : undefined } aria-describedby={ errors[ k ] ? `err-${ k }` : undefined } />
			{ errors[ k ] && (
				<small id={ `err-${ k }` } className="field__error">
					{ errors[ k ] }
				</small>
			) }
		</label>
	);

	return (
		<div className="wrap checkout">
			<form className="checkout__form" onSubmit={ submit } noValidate>
				<h1>Checkout</h1>
				<fieldset>
					<legend>Contact</legend>
					<div className="fields">
						{ field( 'email', 'Email', 'email', 'email' ) }
						{ field( 'phone', 'Phone (optional)', 'tel', 'tel' ) }
					</div>
				</fieldset>
				<fieldset>
					<legend>Shipping address</legend>
					<div className="fields">
						{ field( 'first_name', 'First name', 'text', 'given-name' ) }
						{ field( 'last_name', 'Last name', 'text', 'family-name' ) }
						{ field( 'address_1', 'Address', 'text', 'address-line1' ) }
						{ field( 'city', 'City', 'text', 'address-level2' ) }
						{ field( 'postcode', 'Postcode', 'text', 'postal-code' ) }
						<label className="field">
							<span>Country</span>
							<select value={ form.country } onChange={ set( 'country' ) } autoComplete="country">
								<option value="RS">Serbia</option>
								<option value="BA">Bosnia and Herzegovina</option>
								<option value="HR">Croatia</option>
								<option value="DE">Germany</option>
								<option value="AT">Austria</option>
								<option value="US">United States</option>
							</select>
						</label>
					</div>
				</fieldset>
				<fieldset>
					<legend>Payment</legend>
					<p className="pay">
						<span className="dot dot--live" /> Cash on delivery{ client.mode === 'demo' && ' (demo: nothing is charged)' }
					</p>
				</fieldset>
				<label className="field">
					<span>Order note (optional)</span>
					<input type="text" value={ note } onChange={ ( e ) => setNote( e.target.value ) } />
				</label>
				<button type="submit" className="btn btn--primary btn--block" disabled={ placing }>
					{ placing ? 'Placing order…' : `Place order · ${ money( cart.totals.total_price, cart.totals ) }` }
				</button>
			</form>

			<aside className="summary" aria-label="Order summary">
				<h2>Order summary</h2>
				{ cart.items.map( ( i ) => (
					<div className="summary__line" key={ i.key }>
						<span className="summary__img">
							<img src={ i.images[ 0 ]?.thumbnail || i.images[ 0 ]?.src } alt="" width={ 56 } height={ 56 } />
							<b>{ i.quantity }</b>
						</span>
						<span>{ i.name }</span>
						<span>{ money( Number( i.prices.price ) * i.quantity, i.prices ) }</span>
					</div>
				) ) }
				<div className="summary__total">
					<span>Total</span>
					<strong>{ money( cart.totals.total_price, cart.totals ) }</strong>
				</div>
			</aside>
		</div>
	);
}

export function OrderReceived( { id }: { id: string } ) {
	return (
		<div className="wrap empty-state">
			<div className="check" aria-hidden="true">
				✓
			</div>
			<p className="eyebrow">Order #{ id }</p>
			<h1>Thank you. Your order is in.</h1>
			<p>{ client.mode === 'demo' ? 'This was a demo order, so nothing was charged or shipped.' : 'A confirmation email is on its way.' }</p>
			<a className="btn btn--primary" href={ href( '/' ) }>
				Continue shopping
			</a>
		</div>
	);
}
