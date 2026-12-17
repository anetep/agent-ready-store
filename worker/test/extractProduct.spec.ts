import { describe, it, expect } from "vitest";
import { extractProductFromMarkdown } from "../src/evaluation/extractProduct"

const markdown = `# Store

## Wireless Mouse

- ID: 10
- Price: €39.99

## USB-C Hub

- ID: 11
- Price: €49.99

## Mechanical Keyboard

- ID: 1
- Price: €89.99`;

const expectedProduct = {
    id: 1,
    name: "Mechanical Keyboard",
    priceInCents: 8999,
    formattedPrice: "€89.99",
    available: true
};

describe("extractProductFromMarkdown", () => {
    it("matches the exact product ID instead of a partial ID", () => {
        const productMarkdown = extractProductFromMarkdown(
            markdown,
            expectedProduct.id
        );

        expect(productMarkdown).toBeDefined();
        expect(productMarkdown).toContain(expectedProduct.name);
        expect(productMarkdown).toContain(expectedProduct.formattedPrice);
    });

    it("returns undefined when the product does not exist", () => {
        const expectedProductId = 44
        const productMarkdown = extractProductFromMarkdown(
            markdown,
            expectedProductId
        );

        expect(productMarkdown).toBeUndefined();
    });
});