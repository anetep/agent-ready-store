import { describe, it, expect } from "vitest";
import { getProductDetails, searchProducts } from "../src/catalog";


describe("getProductDetails", () => {
    it("returns the product matching the given ID", () => {
        const product = getProductDetails(1);

        expect(product?.name).toBe("Mechanical Keyboard");
    });
    
    it("returns undefined when the product ID does not exist", () => {
        const product = getProductDetails(2827);

        expect(product).toBeUndefined();
    });
});


describe("searchProducts", () => {
    it("ignores case and surrounding whitespace", () => {
        const searchResult = searchProducts("  KEYBOARD  ");

        expect(searchResult).toHaveLength(2);
    });

    it("returns an empty array when no products match", () => {
        const searchResult = searchProducts("banana");

        expect(searchResult).toHaveLength(0);
    });

    it("finds products by matching their description", () => {
        const searchResult = searchProducts("bluetooth");

        expect(searchResult).toHaveLength(1);
        expect(searchResult[0].name).toBe("Wireless Mouse");
    });

    it("returns all products when the search query is empty", () => {
     const searchResult = searchProducts("");

        expect(searchResult).toHaveLength(5);
    });
});