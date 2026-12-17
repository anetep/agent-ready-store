import type { Product } from "../catalog";
import { formatPrice } from "./formatPrice";

function escapeHTML(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

export function renderHTML(products: readonly Product[]): string {
    const title = "Agent-Ready Store";
    const description = "A fictional catalog of technology essentials for your workspace.";

    const productCards = products.map(product => {
        const isAvailable = product.stock > 0;
        const price = formatPrice(product.priceInCents);

        return `
            <article data-product-id="${product.id}">
                <span class="category">
                    ${escapeHTML(product.category)}
                </span>

                <h2>${escapeHTML(product.name)}</h2>

                <p class="description">
                    ${escapeHTML(product.description)}
                </p>

                <div class="product-details">
                    <strong class="price">${price}</strong>

                    <span class="stock ${isAvailable ? "available" : "unavailable"}">
                        ${isAvailable ? "In stock" : "Out of stock"}
                    </span>
                </div>
            </article>
        `;
    }).join("");

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>${title}</title>

    <style>
        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            font-family: system-ui, sans-serif;
            background: #f7f8fa;
            color: #172033;
        }

        header {
            background: #172033;
            color: white;
            border-top: 5px solid #f6821f;
            padding: 48px 24px;
        }

        .container {
            max-width: 1100px;
            margin: 0 auto;
        }

        h1 {
            margin: 0;
            font-size: clamp(2rem, 5vw, 3rem);
            letter-spacing: -1.5px;
        }

        header p {
            color: #cbd5e1;
            margin: 12px 0 0;
        }

        main {
            padding: 40px 24px;
        }

        .catalog {
            display: grid;
            grid-template-columns: repeat(
                auto-fit,
                minmax(min(100%, 290px), 1fr)
            );
            gap: 20px;
        }

        article {
            display: flex;
            flex-direction: column;
            padding: 24px;
            background: white;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
        }

        .category {
            color: #b45309;
            font-size: 0.75rem;
            font-weight: 700;
            letter-spacing: 1px;
            text-transform: uppercase;
        }

        h2 {
            margin: 12px 0;
            font-size: 1.25rem;
        }

        .description {
            flex: 1;
            color: #526074;
            line-height: 1.6;
            margin: 0 0 24px;
        }

        .product-details {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-top: 1px solid #e2e8f0;
            padding-top: 20px;
        }

        .price {
            font-size: 1.3rem;
            font-weight: 700;
        }

        .stock {
            font-size: 0.8rem;
            font-weight: 600;
            padding: 5px 10px;
            border-radius: 6px;
        }

        .available {
            color: #166534;
            background: #dcfce7;
        }

        .unavailable {
            color: #991b1b;
            background: #fee2e2;
        }

        @media (max-width: 480px) {
            header {
                padding: 32px 20px;
            }

            main {
                padding: 24px 16px;
            }
        }

        .readiness-link {
            display: inline-block;
            margin-top: 16px;
            color: #fed7aa;
            text-decoration: none;
            font-weight: 500;
            font-size: 15px;
        }

        .readiness-link:hover {
            text-decoration: underline;
        }
    </style>
</head>

<body>
    <header>
        <div class="container">
            <h1>${title}</h1>
            <p>${description}</p>
        </div>
        <a class="readiness-link" href="/readiness">
            View agent readiness →
        </a>
    </header>

    <main>
        <div class="container">
            <section class="catalog" aria-label="Product catalog">
                ${productCards}
            </section>
        </div>
    </main>
</body>
</html>`;
}