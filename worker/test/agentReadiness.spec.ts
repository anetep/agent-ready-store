import { exports } from "cloudflare:workers";
import { describe, it, expect } from "vitest";
import { extractProductFromHTML, extractProductFromMarkdown } from "../src/evaluation/extractProduct"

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