export function extractProductFromHTML(
    html: string,
    productId: number
): string | undefined {
    const pattern = new RegExp(
        `<article data-product-id="${productId}">([\\s\\S]*?)</article>`
    );

    return html.match(pattern)?.[1];
}

export function extractProductFromMarkdown(
    markdown: string,
    productId: number
): string | undefined {
    const sections = markdown.split("\n## ");

    return sections.find(section => {
        const lines = section.split("\n");
        return lines.includes(`- ID: ${productId}`);
    });
}