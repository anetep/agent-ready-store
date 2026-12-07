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

const html = `<!doctype html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Agent-Ready Store</title>
</head>
<body>
	<h1>Agent-Ready Store</h1>
	<p>A small store designed for humans and AI agents.</p>
</body>
</html>`;

export default {
	async fetch(request, env, ctx): Promise<Response> {
		return new Response(html, {
			headers: {
				'content-type': 'text/html; charset=UTF-8',
			}
		});
	},
} satisfies ExportedHandler<Env>;
