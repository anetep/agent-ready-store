import type { runAgentJourney } from "../evaluation/agentJourney";
import type { checkRepresentationAccuracy } from "../evaluation/representationAccuracy";
import { formatPrice } from "./formatPrice";

type Journey = Awaited<ReturnType<typeof runAgentJourney>>;

type Report = Awaited<
    ReturnType<typeof checkRepresentationAccuracy>
>;

function escapeHTML(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

export function renderReadiness(
    budgetInCents: number,
    simulateMismatch: boolean,
    journey?: Journey,
    report?: Report,
    error?: string
): string {
    const product = journey?.selectedProduct;

    const passedChecks =
        report?.checks.filter(check => check.passed).length ?? 0;

    const rows = report?.checks.map(check => `
        <tr>
            <th scope="row">${escapeHTML(check.field)}</th>
            <td>${escapeHTML(check.html ?? "Missing")}</td>
            <td class="${check.markdown !== check.mcp ? "mismatch" : ""}">
                ${escapeHTML(check.markdown ?? "Missing")}
            </td>
            <td>${escapeHTML(check.mcp)}</td>
            <td>
                <span class="badge ${check.passed ? "success" : "failure"}">
                    ${check.passed ? "Pass" : "Fail"}
                </span>
            </td>
        </tr>
    `).join("") ?? "";

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport"
          content="width=device-width, initial-scale=1">

    <title>Agent readiness | Agent-Ready Store</title>

    <style>
        * {
            box-sizing: border-box;
        }

        body {
            margin: 0;
            font-family: system-ui, sans-serif;
            background: #f5f7fa;
            color: #172033;
            line-height: 1.5;
        }

        .container {
            width: min(100% - 40px, 1050px);
            margin: 0 auto;
        }

        header {
            background: #172033;
            color: white;
        }

        nav, .section-heading, .step, .result {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
        }

        nav {
            padding: 20px 0;
        }

        nav a {
            color: #d7e1ef;
            font-size: 14px;
        }

        main {
            padding: 36px 0 60px;
        }

        h1 {
            font-size: 32px;
            margin: 0 0 6px;
            letter-spacing: -1px;
        }

        h2 {
            font-size: 19px;
            margin: 0;
        }

        p {
            margin: 6px 0;
        }

        .muted {
            color: #586780;
        }

        section, form {
            margin-top: 22px;
            padding: 24px;
            background: white;
            border: 1px solid #dce3ed;
            border-radius: 10px;
        }

        .controls {
            display: flex;
            align-items: end;
            gap: 14px;
            flex-wrap: wrap;
        }

        label {
            font-size: 14px;
            font-weight: 500;
        }

        input[type="number"] {
            display: block;
            margin-top: 6px;
            padding: 11px 14px;
            width: 170px;
            border: 1px solid #bec9d8;
            border-radius: 6px;
            font: inherit;
        }

        button {
            background: #c64c08;
            color: white;
            font: inherit;
            font-weight: 600;
            padding: 11px 20px;
            border: 0;
            border-radius: 6px;
            cursor: pointer;
        }

        button:hover {
            background: #a83d04;
        }

        .simulation {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-top: 18px;
            color: #586780;
        }

        input[type="checkbox"] {
            accent-color: #c64c08;
            width: 16px;
            height: 16px;
        }

        .section-heading {
            margin-bottom: 16px;
        }

        .step {
            padding: 12px 0;
            border-top: 1px solid #edf0f5;
            font-size: 15px;
        }

        .step span:last-child {
            color: #586780;
            text-align: right;
        }

        .badge {
            display: inline-block;
            font-size: 13px;
            font-weight: 600;
            padding: 4px 10px;
            border-radius: 5px;
            white-space: nowrap;
        }

        .success {
            background: #dcfce7;
            color: #166534;
        }

        .failure {
            background: #fee2e2;
            color: #991b1b;
        }

        .notice {
            background: #fff7ed;
            color: #9a3412;
            border-color: #fed7aa;
        }

        .table-container {
            overflow-x: auto;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 14px;
        }

        th, td {
            padding: 14px 12px;
            text-align: left;
            border-bottom: 1px solid #e6ebf2;
        }

        thead {
            background: #f5f7fa;
            color: #526179;
        }

        .mismatch {
            background: #fff1f2;
            color: #b91c1c;
            font-weight: 600;
        }

        .result strong {
            font-size: 24px;
        }

        .result {
            border-left: 4px solid #15803d;
        }

        @media (max-width: 600px) {
            section, form {
                padding: 16px;
            }

            h1 {
                font-size: 26px;
            }

            .result {
                flex-wrap: wrap;
            }
        }
    </style>
</head>

<body>
    <header>
        <nav class="container">
            <strong>Agent-Ready Store</strong>
            <a href="/">Back to store</a>
        </nav>
    </header>

    <main class="container">
        <h1>Agent readiness</h1>

        <p class="muted">
            Find an in-stock keyboard below a given budget
            and verify its information across HTML, Markdown and MCP.
        </p>

        <form method="GET" action="/readiness">
            <div class="controls">
                <label>
                    Budget (€)
                    <input
                        type="number"
                        name="budget"
                        min="0.01"
                        max="100000"
                        step="0.01"
                        value="${budgetInCents / 100}"
                        required
                    >
                </label>

                <button type="submit">Run evaluation</button>
            </div>

            <label class="simulation">
                <input
                    type="checkbox"
                    name="simulate"
                    value="true"
                    ${simulateMismatch ? "checked" : ""}
                >
                Simulate Markdown price mismatch
            </label>
        </form>

        ${error ? `
            <section class="failure">
                <h2>Evaluation failed</h2>
                <p>${escapeHTML(error)}</p>
            </section>
        ` : ""}

        ${journey ? `
            <section>
                <div class="section-heading">
                    <h2>Agent journey</h2>
                    <span class="badge success">Completed</span>
                </div>

                <div class="step">
                    <span>Discover MCP server</span>
                    <span>Server card found</span>
                </div>

                <div class="step">
                    <span>Discover available tools</span>
                    <span>${journey.tools.length} tools</span>
                </div>

                <div class="step">
                    <span>Search for keyboards</span>
                    <span>${journey.products.length} results</span>
                </div>

                <div class="step">
                    <span>Apply budget and availability constraints</span>
                    <span>${product ? "Match found" : "No match"}</span>
                </div>

                <div class="step">
                    <span>Retrieve product details</span>
                    <span>${product ? "Verified" : "Skipped"}</span>
                </div>
            </section>
        ` : ""}

        ${simulateMismatch && report ? `
            <section class="notice">
                <strong>Simulation enabled</strong>
                <p>
                    The Markdown price was changed to €0.90
                    for this evaluation only.
                </p>
            </section>
        ` : ""}

        ${report ? `
            <section>
                <div class="section-heading">
                    <h2>Representation consistency</h2>

                    <span class="badge ${report.passed ? "success" : "failure"}">
                        ${passedChecks}/${report.checks.length} passed
                    </span>
                </div>

                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Field</th>
                                <th>HTML</th>
                                <th>Markdown</th>
                                <th>MCP</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${rows}
                        </tbody>
                    </table>
                </div>
            </section>
        ` : ""}

        ${product && report?.passed ? `
            <section class="result">
                <div>
                    <p class="muted">Selected product</p>
                    <h2>${escapeHTML(product.name)}</h2>
                </div>

                <strong>${formatPrice(product.priceInCents)}</strong>
            </section>
        ` : ""}

        ${report && !report.passed ? `
            <section class="failure">
                <h2>Recommendation withheld</h2>
                <p>
                    Product information differs across representations.
                    Review the inconsistent fields before recommending
                    this product.
                </p>
            </section>
        ` : ""}

        ${journey && !product ? `
            <section class="notice">
                <h2>No matching product</h2>
                <p>
                    No available keyboard costs less than
                    ${formatPrice(budgetInCents)}.
                </p>
            </section>
        ` : ""}
    </main>
</body>
</html>`;
}