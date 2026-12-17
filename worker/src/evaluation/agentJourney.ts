import {
    Client,
    StreamableHTTPClientTransport
} from "@modelcontextprotocol/client";

import { z } from "zod";

export type Fetcher = (
    url: string | URL,
    init?: RequestInit
) => Promise<Response>;

const serverCardSchema = z.object({
    transport: z.object({
        type: z.literal("streamable-http"),
        endpoint: z.url()
    })
});

const productSchema = z.object({
    id: z.number().int().positive(),
    name: z.string(),
    category: z.string(),
    priceInCents: z.number().int().nonnegative(),
    stock: z.number().int().nonnegative()
});

const searchResultSchema = z.object({
    products: z.array(productSchema)
});

const productDetailsSchema = z.object({
    product: productSchema
});

export async function runAgentJourney(
    origin: string,
    fetcher: Fetcher,
    budgetInCents: number = 10000
) {
    const response = await fetcher(
        `${origin}/.well-known/mcp/server-card.json`
    );

    if (!response.ok) {
        throw new Error("Unable to discover MCP server");
    }

    const serverCard = serverCardSchema.parse(
        await response.json()
    );

    const endpoint = new URL(serverCard.transport.endpoint);

    if (endpoint.origin !== origin || endpoint.pathname !== "/mcp") {
        throw new Error("Unexpected MCP endpoint");
    }

    const client = new Client({
        name: "agent-readiness-checker",
        version: "1.0.0"
    });

    const transport = new StreamableHTTPClientTransport(
        endpoint,
        { fetch: fetcher }
    );

    try {
        await client.connect(transport);

        const { tools } = await client.listTools();

        const toolNames = tools.map(tool => tool.name);

        if (
            !toolNames.includes("search_products") ||
            !toolNames.includes("get_product_details")
        ) {
            throw new Error("Required tools are unavailable");
        }

        const searchResult = await client.callTool({
            name: "search_products",
            arguments: {
                query: "keyboard"
            }
        });

        if (searchResult.isError) {
            throw new Error("Product search failed");
        }

        const { products } = searchResultSchema.parse(
            searchResult.structuredContent
        );

        const selectedProduct = products.find(product => {
            return product.category === "Keyboards" && product.stock > 0 && product.priceInCents < budgetInCents
        });

        if (!selectedProduct) {
            return {
                tools: toolNames,
                products,
                selectedProduct: null,
                budgetInCents
            };
        }

        const detailsResult = await client.callTool({
            name: "get_product_details",
            arguments: {
                id: selectedProduct.id
            }
        });

        if (detailsResult.isError) {
            throw new Error("Unable to retrieve product details");
        }

        const { product } = productDetailsSchema.parse(
            detailsResult.structuredContent
        );


        if (
            product.id !== selectedProduct.id ||
            product.name !== selectedProduct.name ||
            product.priceInCents !== selectedProduct.priceInCents ||
            product.stock !== selectedProduct.stock ||
            product.category !== selectedProduct.category
        ) {
            throw new Error("Inconsistent product information between MCP tools");
        }

        return {
            tools: toolNames,
            products,
            selectedProduct: product,
            budgetInCents
        };

    } finally {
        await client.close();
    }
}