import { searchProducts } from "./catalog";
import { renderHTML } from "./renderers/html";

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const products = searchProducts("");
		const body = renderHTML(products);

		return new Response(body, {
			status: 200,
			headers: {
				"Content-Type": "text/html; charset=utf-8"
			}
		});
	},
} satisfies ExportedHandler<Env>;
