<?php
/**
 * Plugin Name:       Headless Bridge for WooCommerce
 * Description:       Lets a headless storefront on another domain use the WooCommerce Store API: CORS for allowed origins, Cart-Token headers, and no nonce for token-based carts.
 * Version:           1.0.0
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Requires Plugins:  woocommerce
 * Author:            Ninoslav Zebic
 * Author URI:        https://zebicninoslav.github.io/
 * License:           GPL-2.0-or-later
 * Text Domain:       headless-bridge
 *
 * @package HeadlessBridge
 */

defined( 'ABSPATH' ) || exit;

/**
 * Allowed storefront origins. Set in Settings → Headless Bridge, or define
 * HEADLESS_BRIDGE_ORIGINS in wp-config.php (comma-separated).
 *
 * @return string[]
 */
function headless_bridge_origins() {
	$raw = defined( 'HEADLESS_BRIDGE_ORIGINS' ) ? HEADLESS_BRIDGE_ORIGINS : get_option( 'headless_bridge_origins', 'https://zebicninoslav.github.io' );
	$out = array();
	foreach ( preg_split( '/[\s,]+/', (string) $raw ) as $origin ) {
		$origin = untrailingslashit( esc_url_raw( trim( $origin ) ) );
		if ( $origin ) {
			$out[] = $origin;
		}
	}
	return apply_filters( 'headless_bridge_origins', $out );
}

/**
 * Is the current request from an allowed storefront?
 *
 * @return string|false The origin, or false.
 */
function headless_bridge_allowed_origin() {
	$origin = get_http_origin();
	return ( $origin && in_array( untrailingslashit( $origin ), headless_bridge_origins(), true ) ) ? $origin : false;
}

/**
 * Only touch Store API requests.
 *
 * @return bool
 */
function headless_bridge_is_store_api() {
	$uri = isset( $_SERVER['REQUEST_URI'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REQUEST_URI'] ) ) : '';
	return false !== strpos( $uri, '/wc/store/' );
}

/**
 * CORS headers for allowed origins (including preflight).
 */
add_action(
	'rest_api_init',
	static function () {
		if ( ! headless_bridge_is_store_api() ) {
			return;
		}
		remove_filter( 'rest_pre_serve_request', 'rest_send_cors_headers' );
		add_filter(
			'rest_pre_serve_request',
			static function ( $served ) {
				$origin = headless_bridge_allowed_origin();
				if ( $origin ) {
					header( 'Access-Control-Allow-Origin: ' . $origin );
					header( 'Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS' );
					header( 'Access-Control-Allow-Headers: Content-Type, Cart-Token, Nonce' );
					header( 'Access-Control-Expose-Headers: Cart-Token, Nonce, X-WP-Total, X-WP-TotalPages' );
					header( 'Access-Control-Max-Age: 600' );
					header( 'Vary: Origin', false );
				}
				return $served;
			}
		);
	},
	15
);

/**
 * Carts from the storefront are identified by Cart-Token, so the cookie-based
 * nonce check is skipped, but only for allowed origins.
 */
add_filter(
	'woocommerce_store_api_disable_nonce_check',
	static function ( $disabled ) {
		return headless_bridge_allowed_origin() ? true : $disabled;
	}
);

/**
 * Settings → Headless Bridge.
 */
add_action(
	'admin_init',
	static function () {
		register_setting(
			'headless_bridge',
			'headless_bridge_origins',
			array(
				'type'              => 'string',
				'sanitize_callback' => 'sanitize_textarea_field',
				'default'           => 'https://zebicninoslav.github.io',
			)
		);
	}
);

add_action(
	'admin_menu',
	static function () {
		add_options_page(
			__( 'Headless Bridge', 'headless-bridge' ),
			__( 'Headless Bridge', 'headless-bridge' ),
			'manage_options',
			'headless-bridge',
			static function () {
				?>
				<div class="wrap">
					<h1><?php esc_html_e( 'Headless Bridge', 'headless-bridge' ); ?></h1>
					<form method="post" action="options.php">
						<?php settings_fields( 'headless_bridge' ); ?>
						<table class="form-table" role="presentation">
							<tr>
								<th scope="row"><label for="headless_bridge_origins"><?php esc_html_e( 'Allowed storefront origins', 'headless-bridge' ); ?></label></th>
								<td>
									<textarea name="headless_bridge_origins" id="headless_bridge_origins" rows="4" class="large-text code"><?php echo esc_textarea( get_option( 'headless_bridge_origins', 'https://zebicninoslav.github.io' ) ); ?></textarea>
									<p class="description"><?php esc_html_e( 'One per line, e.g. https://shop.example.com. Only these sites can use the Store API from the browser.', 'headless-bridge' ); ?></p>
								</td>
							</tr>
						</table>
						<?php submit_button(); ?>
					</form>
				</div>
				<?php
			}
		);
	}
);
