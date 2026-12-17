import type { Fetcher } from "./agentJourney";
import {
    extractProductFromHTML,
    extractProductFromMarkdown
} from "./extractProduct";

import type { Product } from "../catalog";

type ProductData = Pick<
    Product,
    "id" | "name" | "priceInCents" | "stock"
>;

function compareField(
    field: string,
    html: string | undefined,
    markdown: string | undefined,
    mcp: string
): RepresentationCheck {
    return {
        field,
        html,
        markdown,
        mcp,
        passed: html === mcp && markdown === mcp
    };
}

type RepresentationCheck = {
    field: string;
    html: string | undefined;
    markdown: string | undefined;
    mcp: string;
    passed: boolean;
};

export async function checkRepresentationAccuracy(
    origin: string,
    fetcher: Fetcher,
    product: ProductData,
    simulateMismatch: boolean = false
) {
    const [htmlResponse, markdownResponse] = await Promise.all([
        fetcher(origin, {
            headers: {
                Accept: "text/html"
            }
        }),
        fetcher(origin, {
            headers: {
                Accept: "text/markdown"
            }
        })
    ]);

    if (!htmlResponse.ok || !markdownResponse.ok) {
        throw new Error("Unable to retrieve product representations");
    }

    if (
        !htmlResponse.headers.get("Content-Type")?.includes("text/html") ||
        !markdownResponse.headers.get("Content-Type")?.includes("text/markdown")
    ) {
        throw new Error("Unexpected representation content type");
    }

    const [html, markdown] = await Promise.all([
        htmlResponse.text(),
        markdownResponse.text()
    ]);

    const productHTML = extractProductFromHTML(
        html,
        product.id
    );

    const originalMarkdown = extractProductFromMarkdown(
        markdown,
        product.id
    );

    const productMarkdown = simulateMismatch
        ? originalMarkdown?.replace(
            /^- Price: .+$/m,
            "- Price: €0.90"
        )
        : originalMarkdown;

    const htmlName = productHTML
        ?.match(/<h2>(.*?)<\/h2>/)?.[1]?.trim();

    const htmlPrice = productHTML
        ?.match(/<strong class="price">(.*?)<\/strong>/)?.[1]?.trim();

    const htmlAvailability = productHTML
        ?.match(/<span class="stock [^"]*">([\s\S]*?)<\/span>/)?.[1]?.trim();

    const markdownName = productMarkdown
        ?.split("\n")[0]?.trim();

    const markdownPrice = productMarkdown
        ?.match(/^- Price: (.+)$/m)?.[1]?.trim();

    const markdownAvailability = productMarkdown
        ?.match(/^- Availability: (.+)$/m)?.[1]?.trim();

    const expectedPrice = `€${(product.priceInCents / 100).toFixed(2)}`;

    const expectedAvailability = product.stock > 0
        ? "In stock"
        : "Out of stock";

    const checks = [
        compareField(
            "Name",
            htmlName,
            markdownName,
            product.name
        ),
        compareField(
            "Price",
            htmlPrice,
            markdownPrice,
            expectedPrice
        ),
        compareField(
            "Availability",
            htmlAvailability,
            markdownAvailability,
            expectedAvailability
        )
    ];

    return {
        checks,
        passed: checks.every(check => check.passed)
    };
}