/**
 * Build: TypeScript + React → dist/ with esbuild (≈50 ms).
 * npm run build | npm run dev (watch + local server on :5173)
 */
import * as esbuild from 'esbuild';
import { cpSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';

const dev = process.argv.includes( '--dev' );
rmSync( 'dist', { recursive: true, force: true } );
mkdirSync( 'dist', { recursive: true } );
cpSync( 'public', 'dist', { recursive: true } );
copyFileSync( 'index.html', 'dist/index.html' );

const options = {
	entryPoints: { app: 'src/main.tsx' },
	outdir: 'dist',
	bundle: true,
	format: 'esm',
	target: 'es2020',
	minify: ! dev,
	sourcemap: dev,
	jsx: 'automatic',
	define: { 'process.env.NODE_ENV': dev ? '"development"' : '"production"' },
	loader: { '.woff': 'file' },
	external: [ 'fonts/*' ],
	logLevel: 'info',
};

if ( dev ) {
	const ctx = await esbuild.context( options );
	await ctx.watch();
	const { port } = await ctx.serve( { servedir: 'dist', port: 5173 } );
	console.log( `Dev server: http://localhost:${ port }` );
} else {
	await esbuild.build( options );
}
