export function createApiCatalog(origin: string) {
    return {
        linkset: [
            {
                anchor: `${origin}/mcp`,
                "service-desc": [
                    {
                        href: `${origin}/.well-known/mcp/server-card.json`,
                        type: "application/json"
                    }
                ],
                "service-doc": [
                    {
                        href: `${origin}/docs`,
                        type: "text/plain"
                    }
                ]
            }
        ]
    };
}