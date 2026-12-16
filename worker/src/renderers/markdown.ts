import type { Product } from "../catalog";
import { formatPrice } from "./formatPrice";

export function renderMarkdown(products: readonly Product[]): string {
    const title = "Agent-Ready Store";
    const description = "A fictional catalog of technology essentials for your workspace.";

    const productsInfo = products.map(product => {
        const isAvailable = product.stock > 0;
        const price = formatPrice(product.priceInCents);

        return [
            `## ${product.name}`,
            "",
            `- ID: ${product.id}`,
            `- Category: ${product.category}`,
            `- Price: ${price}`,
            `- Availability: ${isAvailable ? "In stock" : "Out of stock"}`,
            `- Description: ${product.description}`
        ].join("\n");
    }).join("\n\n");

    return [
        `# ${title}`,
        description,
        productsInfo
    ].join("\n\n");
}