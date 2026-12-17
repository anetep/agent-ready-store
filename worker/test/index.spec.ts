import { env, exports } from "cloudflare:workers";
import {
	createExecutionContext,
	waitOnExecutionContext,
} from "cloudflare:test";
import { describe, it, expect } from "vitest";
import worker from "../src/index";

// For now, you'll need to do something like this to get a correctly-typed
// `Request` to pass to `worker.fetch()`.
const IncomingRequest = Request<unknown, IncomingRequestCfProperties>;

describe("Storefront", () => {
	it("renders the product catalog as HTML (unit style)", async () => {
		const request = new IncomingRequest("http://example.com");
		// Create an empty context to pass to `worker.fetch()`.
		const ctx = createExecutionContext();
		const response = await worker.fetch(request, env, ctx);
		// Wait for all `Promise`s passed to `ctx.waitUntil()` to settle before running test assertions
		await waitOnExecutionContext(ctx);
		expect(response.status).toBe(200);
		expect(response.headers.get("Content-type")).toContain("text/html");
	});

	it("serves the HTML storefront over HTTP (integration style)", async () => {
		const response = await exports.default.fetch("https://example.com");
		const html = await response.text();
		expect(html).toContain("Agent-Ready Store");
		expect(html).toContain("Mechanical Keyboard");
		expect(html).toContain("€89.99");
	});

	it("serves Markdown when requested through the Accept header", async () => {
		const response = await exports.default.fetch("https://example.com", {
			headers: {
				Accept: "text/markdown"
			}
		});
		const markdown = await response.text();
		expect(response.status).toBe(200);
		expect(response.headers.get("Content-type")).toContain("text/markdown");
		expect(response.headers.get("Vary")).toContain("Accept")
		expect(markdown).toContain("# Agent-Ready Store");
		expect(markdown).toContain("## Mechanical Keyboard");
		expect(markdown).toContain("€89.99");
		expect(markdown).toContain("Out of stock")
		expect(response.headers.get("Cache-Control")).toBe("no-store");
	});

	it("filters products using the query parameter", async () => {
		const response = await exports.default.fetch(
			"https://example.com/?query=keyboard"
		);

		const html = await response.text();

		expect(response.status).toBe(200);
		expect(html).toContain("Mechanical Keyboard");
		expect(html).toContain("Ergonomic Keyboard");
		expect(html).not.toContain("Wireless Mouse");
	});

	it("exposes product search through declarative WebMCP", async () => {
		const response = await exports.default.fetch(
			"https://example.com/"
		);

		const html = await response.text();

		expect(html).toContain('toolname="search_products"');
		expect(html).toContain("tooldescription=");
		expect(html).toContain("toolparamdescription=");
		expect(html).toContain("toolautosubmit");
	});
});
