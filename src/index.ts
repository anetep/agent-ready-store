/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

import { products } from './catalog';

function renderStorePage(): string {
	const productCards = products
		.map(
			(product) => `
				<article>
					<h2>${product.name}</h2>
					<p>${product.description}</p>
					<p>${product.price.toFixed(2)} ${product.currency}</p>
					<p>Available: ${product.quantity > 0 ? 'Yes' : 'No'}</p>
				</article>
			`,
		)
		.join('\n');

	return `<!doctype html>
		<html lang="en">
		<head>
			<meta charset="UTF-8">
			<meta name="viewport" content="width=device-width, initial-scale=1.0">
			<title>Agent-Ready Store</title>
		</head>
		<body>
			<h1>Agent-Ready Store</h1>
			<p>A small store designed for humans and AI agents.</p>

			<section>
				${productCards}
			</section>
		</body>
		</html>`;
		}

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname !== '/') {
			return new Response('Not found', { status: 404 });
		}

		return new Response(renderStorePage(), {
			headers: {
				'content-type': 'text/html; charset=UTF-8',
			},
		});
	},
} satisfies ExportedHandler<Env>;
