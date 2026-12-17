export function renderRobots(origin: string): string {
    return [
       "User-agent: *",
        "Content-Signal: ai-train=no, search=yes, ai-input=yes",
        "Allow: /",
        "",
        "User-agent: OAI-SearchBot",
        "User-agent: Claude-SearchBot",
        "User-agent: PerplexityBot",
        "Allow: /",
        "",
        "User-agent: GPTBot",
        "User-agent: ClaudeBot",
        "Disallow: /",
        "",
        `Sitemap: ${origin}/sitemap.xml`,
        "",
    ].join("\n");
}