import { searchProducts } from "./catalog";
import { renderHTML } from "./renderers/html";
import { renderMarkdown } from "./renderers/markdown";
import { mcpHandler } from "./mcp";
import { renderRobots } from "./discovery/robots";
import { renderSitemap } from "./discovery/sitemap";
import { createMcpServerCard } from "./discovery/mcpServerCard";
import { createApiCatalog } from "./discovery/apiCatalog";
import { renderApiDocs } from "./discovery/apiDocs";
import { runAgentJourney } from "./evaluation/agentJourney";
import { checkRepresentationAccuracy } from "./evaluation/representationAccuracy";
import { renderReadiness } from "./renderers/readiness";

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

		if (url.pathname === "/readiness") {
			const budget = url.searchParams.get("budget");

			const simulateMismatch =
				url.searchParams.get("simulate") === "true";

			const headers = {
				"Content-Type": "text/html; charset=utf-8",
				"Cache-Control": "no-store"
			};

			if (budget === null) {
				return new Response(
					renderReadiness(10000, false),
					{ headers }
				);
			}

			const budgetInCents = Math.round(Number(budget) * 100);

			if (
				!/^\d+(\.\d{1,2})?$/.test(budget) ||
				!Number.isSafeInteger(budgetInCents) ||
				budgetInCents <= 0 ||
				budgetInCents > 10000000
			) {
				return new Response("Invalid budget", {
					status: 400
				});
			}

			const fetcher = (input: string | URL, init?: RequestInit) => {
				const target = new URL(input);

				const headers = new Headers(init?.headers);

				headers.set("Host", target.host);

				return ctx.exports.default.fetch(target.toString(), {
					...init,
					headers
				});
			};

			try {
				const journey = await runAgentJourney(
					url.origin,
					fetcher,
					budgetInCents
				);

				const report = journey.selectedProduct
					? await checkRepresentationAccuracy(
						url.origin,
						fetcher,
						journey.selectedProduct,
						simulateMismatch
					)
					: undefined;

				return new Response(
					renderReadiness(
						budgetInCents,
						simulateMismatch,
						journey,
						report
					),
					{ headers }
				);

			} catch (error) {
				console.error("Evaluation failed", error);

				return new Response(
					renderReadiness(
						budgetInCents,
						simulateMismatch,
						undefined,
						undefined,
						"The evaluation could not be completed."
					),
					{
						status: 500,
						headers
					}
				);
			}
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

		const query = url.searchParams.get("query") ?? "";
		const products = searchProducts(query);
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
