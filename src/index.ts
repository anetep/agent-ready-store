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

function renderStoreMarkdown(): string {
	const productLines = products
		.map(
			(product) =>
				`- **${product.name}** — ${product.description}. Price: ${product.price.toFixed(2)} ${product.currency}. In stock: ${product.quantity > 0 ? 'yes' : 'no'}.`,
		)
		.join('\n');

	return `# Agent-Ready Store

A small store designed for humans and AI agents.

## Products

${productLines}
`;
}

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname !== '/') {
			return new Response('Not found', { status: 404 });
		}

		const acceptsMarkdown =
			request.headers.get('accept')?.includes('text/markdown') ?? false;

		if (acceptsMarkdown) {
			return new Response(renderStoreMarkdown(), {
				headers: {
					'content-type': 'text/markdown; charset=UTF-8',
					vary: 'Accept',
				},
			});
		}

		return new Response(renderStorePage(), {
			headers: {
				'content-type': 'text/html; charset=UTF-8',
				vary: 'Accept',
			},
		});
	},
} satisfies ExportedHandler<Env>;