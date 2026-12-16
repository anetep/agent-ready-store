import type { Product } from "../catalog";

const formatter = new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR"
});

export function renderHTML(products: readonly Product[]): string {
    const title = "Agent-Ready Store";
    const description = "Fictional store"
    const productCards = products.map(product => `
        <article>
            <h2>${product.name}</h2>
            <h4>${product.description}</h4>
            <h5>${product.category}</h5>
            <p>${formatter.format(product.priceInCents / 100)}</p>
            <p>${product.stock > 0 ? "In stock" : "Out"}</p>
        </article>
    `).join("");

    return `
        <header>
            <h1>${title}</h1>
            <h2>${description}</h2>
        </header>
        <div>
            ${productCards}
        </div>
        `
}