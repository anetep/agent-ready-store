import { serverInfo } from "../serverInfo";

export function createMcpServerCard(origin: string){
    return {
        serverInfo,
        transport: {
            type: "streamable-http",
            endpoint: `${origin}/mcp`
        },
        capabilities: {
            tools: {}
        }
    };
}