import { searchProducts } from "./catalog";
import { renderHTML } from "./renderers/html";
import { renderMarkdown } from "./renderers/markdown";
import { mcpHandler } from "./mcp";

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname === "/mcp") {
			return mcpHandler(request, env, ctx);
		}

		const products = searchProducts("");
		const accept = request.headers.get("Accept")

		if (accept?.includes("text/markdown")){
			const body = renderMarkdown(products);
			return new Response(body, {
				status: 200,
				headers: {
					"Content-Type": "text/markdown; charset=utf-8",
					"Vary": "Accept",
					"Cache-Control": "no-store",
					"Content-Signal": "ai-train=no, search=yes, ai-input=yes"
				}
			})
		}
		
		const body = renderHTML(products);
		return new Response(body, {
			status: 200,
			headers: {
				"Content-Type": "text/html; charset=utf-8",
				"Vary": "Accept",
				"Cache-Control": "no-store",
				"Content-Signal": "ai-train=no, search=yes, ai-input=yes"
			}
		});
	},
} satisfies ExportedHandler<Env>;
