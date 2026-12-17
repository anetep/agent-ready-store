import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

import { searchProducts, getProductDetails } from "./catalog";

function createServer() {
    const server = new McpServer({
        name: "agent-ready-store",
        version: "1.0.0"
    });

    // List all products
    server.registerTool(
        "list_products",
        {
            description: "List all products in the store catalog.",
            inputSchema: z.object({}),
            annotations: {
                readOnlyHint: true
            }
        },
        async () => {
            const products = searchProducts("");

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(products)
                    }
                ],
                structuredContent: {
                    products
                }
            };
        }
    );


    server.registerTool(
        "search_products",
        {
            description: "Search products by name or description.",
            inputSchema: z.object({
                query: z.string().trim().min(1).max(100)
            }),
            annotations: {
                readOnlyHint: true
            }
        },
        async ({ query }) => {
            const products = searchProducts(query);

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(products)
                    }
                ],
                structuredContent: {
                    products
                }
            };
        }
    );

    
    server.registerTool(
        "get_product_details",
        {
            description: "Retrieve product details by product ID.",
            inputSchema: z.object({
                id: z.number().int().positive()
            }),
            annotations: {
                readOnlyHint: true
            }
        },
        async ({ id }) => {
            const product = getProductDetails(id);

            if (product === undefined) {
                return {
                    isError: true,
                    content: [
                        {
                            type: "text",
                            text: `Product with ID ${id} was not found.`
                        }
                    ]
                };
            }

            return {
                content: [
                    {
                        type: "text",
                        text: JSON.stringify(product)
                    }
                ],
                structuredContent: {
                    product
                }
            };
        }
    );

    return server;
}

export const mcpHandler = createMcpHandler(createServer);