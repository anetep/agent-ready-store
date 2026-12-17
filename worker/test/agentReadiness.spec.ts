import { exports } from "cloudflare:workers";
import { describe, it, expect } from "vitest";
import { extractProductFromHTML, extractProductFromMarkdown } from "../src/evaluation/extractProduct"
import { runAgentJourney } from "../src/evaluation/agentJourney";
import { checkRepresentationAccuracy } from "../src/evaluation/representationAccuracy";

const expectedProduct = {
    id: 1,
    name: "Mechanical Keyboard",
    priceInCents: 8999,
    formattedPrice: "€89.99",
    available: true
};

describe("Agent readiness - representation accuracy", () => {
   it("displays the correct product information in HTML", async () => {
        const response = await exports.default.fetch("https://example.com");

        expect(response.status).toBe(200);
        expect(response.headers.get("Content-Type")).toContain("text/html");

        const html = await response.text();

        const productHTML = extractProductFromHTML(
            html,
            expectedProduct.id
        );

        expect(productHTML).toBeDefined();
        expect(productHTML).toContain(expectedProduct.name);
        expect(productHTML).toContain(expectedProduct.formattedPrice);
        expect(productHTML).toContain(
            expectedProduct.available ? "In stock" : "Out of stock"
        );
    });

    it("displays the correct product information in Markdown", async () => {
        const response = await exports.default.fetch("https://example.com", {
			headers: {
				Accept: "text/markdown"
			}
		});

        expect(response.status).toBe(200);
        expect(response.headers.get("Content-Type")).toContain("text/markdown");
        const markdown = await response.text();

        const productMarkdown = extractProductFromMarkdown(
            markdown,
            expectedProduct.id
        );

        expect(productMarkdown).toBeDefined();
        expect(productMarkdown).toContain(expectedProduct.name);
        expect(productMarkdown).toContain(expectedProduct.formattedPrice);
        expect(productMarkdown).toContain(
            expectedProduct.available ? "In stock" : "Out of stock"
        );
    });
});

describe("Agent readiness - agent journey", () => {
    const origin = "https://example.com";

    const fetcher = (url: string | URL, init?: RequestInit) =>
        exports.default.fetch(url.toString(), init);

    it("discovers the MCP server and its available tools", async () => {
        const result = await runAgentJourney(origin, fetcher);

        expect(result.tools).toContain("list_products");
        expect(result.tools).toContain("search_products");
        expect(result.tools).toContain("get_product_details");
    });

    it("finds an available keyboard under €100", async () => {
        const result = await runAgentJourney(origin, fetcher, 10000);

        expect(result.selectedProduct).not.toBeNull();

        expect(result.selectedProduct?.id).toBe(expectedProduct.id);
        expect(result.selectedProduct?.name).toBe(expectedProduct.name);
        expect(result.selectedProduct?.priceInCents).toBe(
            expectedProduct.priceInCents
        );

        expect(result.selectedProduct?.stock).toBeGreaterThan(0);
        expect(result.selectedProduct?.category).toBe("Keyboards");
    });

    it("returns no product when none meets the budget", async () => {
        const result = await runAgentJourney(origin, fetcher, 5000);

        expect(result.selectedProduct).toBeNull();
    });

    it("excludes products priced exactly at the budget", async () => {
        const result = await runAgentJourney(origin, fetcher, 8999);

        expect(result.selectedProduct).toBeNull();
    });

    it("returns consistent product information across HTML, Markdown and MCP", async () => {
        const journey = await runAgentJourney(
            origin,
            fetcher,
            10000
        );

        if (!journey.selectedProduct) {
            throw new Error("Expected an eligible product");
        }

        const report = await checkRepresentationAccuracy(
            origin,
            fetcher,
            journey.selectedProduct
        );

        expect(report.checks).toHaveLength(3);
        expect(report.passed).toBe(true);
    });
});


describe("Agent readiness dashboard", () => {
    it("recommends a product when all representations agree", async () => {
        const response = await exports.default.fetch(
            "http://localhost:8787/readiness?budget=100"
        );

        expect(response.status).toBe(200);

        const html = await response.text();

        expect(html).toContain("3/3 passed");
        expect(html).toContain("Mechanical Keyboard");
        expect(html).toContain("Selected product");
        expect(html).not.toContain("Recommendation withheld");
    });

    it("withholds recommendations when prices differ", async () => {
        const response = await exports.default.fetch(
            "http://localhost:8787/readiness?budget=100&simulate=true"
        );

        expect(response.status).toBe(200);

        const html = await response.text();

        expect(html).toContain("2/3 passed");
        expect(html).toContain("€0.90");
        expect(html).toContain("Recommendation withheld");
        expect(html).not.toContain("Selected product");
    });

    it("reports when no product meets the budget", async () => {
        const response = await exports.default.fetch(
            "http://localhost:8787/readiness?budget=50"
        );

        expect(response.status).toBe(200);

        const html = await response.text();

        expect(html).toContain("No matching product");
        expect(html).not.toContain("Selected product");
    });

    it("rejects invalid budgets", async () => {
        const response = await exports.default.fetch(
            "http://localhost:8787/readiness?budget=-10"
        );

        expect(response.status).toBe(400);
    });
});