import { searchProducts } from "./catalog";
import { renderHTML } from "./renderers/html";
import { renderMarkdown } from "./renderers/markdown";
import { mcpHandler } from "./mcp";
import { renderRobots } from "./discovery/robots";
import { renderSitemap } from "./discovery/sitemap";
import { createMcpServerCard } from "./discovery/mcpServerCard";
import { createApiCatalog } from "./discovery/apiCatalog";
import { renderApiDocs } from "./discovery/apiDocs";

const apiCatalogLink = '</.well-known/api-catalog>; rel="api-catalog"';
const contentSignal = "ai-train=no, search=yes, ai-input=yes";

const storefrontHeaders = {
    "Vary": "Accept",
    "Cache-Control": "no-store",
    "Content-Signal": contentSignal,
    "Link": apiCatalogLink
};

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname === "/robots.txt") {
			const body = renderRobots(url.origin);
			return new Response(body, {
				status: 200,
				headers: {
					"Content-Type": "text/plain; charset=utf-8",
					"Content-Signal":contentSignal
				}
			})
		}

		if (url.pathname === "/sitemap.xml") {
			const body = renderSitemap(url.origin);
			return new Response(body, {
				status: 200,
				headers: {
					"Content-Type": "application/xml; charset=utf-8",
					"Content-Signal": contentSignal
				}
			})
		}

		if (url.pathname === "/mcp") {
			return mcpHandler(request, env, ctx);
		}

		if (url.pathname === "/.well-known/mcp/server-card.json") {
			const data = createMcpServerCard(url.origin);
			return Response.json(data);
		}

		if (url.pathname === "/.well-known/api-catalog") {
			const headers = {
				"Content-Type": "application/linkset+json",
				"Link": apiCatalogLink
			};

			if (request.method === "HEAD") {
				return new Response(null, { headers });
			}

			return Response.json(createApiCatalog(url.origin), {
				headers
			});
		}
		
		if (url.pathname === "/docs") {
			const body = renderApiDocs(url.origin);
			return new Response(body, {
				status: 200,
				headers: {
					"Content-Type": "text/plain; charset=utf-8",
				}
			})
		}

		if (url.pathname !== "/") {
			const body = "Not found";
			return new Response(body, {
				status: 404,
				headers: {
					"Content-Type": "text/plain; charset=utf-8",
				}
			})
		}

		const products = searchProducts("");
		const accept = request.headers.get("Accept")

		if (accept?.includes("text/markdown")){
			const body = renderMarkdown(products);
			return new Response(body, {
				status: 200,
				headers: {
					"Content-Type": "text/markdown; charset=utf-8",
					...storefrontHeaders
				}
			})
		}
		
		const body = renderHTML(products);
		return new Response(body, {
			status: 200,
			headers: {
				"Content-Type": "text/html; charset=utf-8",
				...storefrontHeaders
			}
		});
	},
} satisfies ExportedHandler<Env>;
