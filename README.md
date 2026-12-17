# Agent-Ready Store

I built a small fictional store to learn how people and AI agents can use the same product catalog. It runs on a Cloudflare Worker written in TypeScript. You can browse the store, request a Markdown version of any search or connect an MCP client.

[Browse the store](https://agent-ready-store.anete-dev.workers.dev/) · [Open the dashboard](https://agent-ready-store.anete-dev.workers.dev/readiness) · [Read the MCP tool docs](https://agent-ready-store.anete-dev.workers.dev/docs)

## Why I built the dashboard

While checking the Markdown catalog with `curl`, I spotted a mechanical keyboard selling for **€0.90**. It was supposed to cost **€89.99**. I’d converted the price from cents to euros twice.

The request had returned `200 OK`. A test that only checked the status and content type would have missed the bug. I wanted to know whether I could catch it before an agent recommended the keyboard to someone.

So I built a dashboard around one shopping task. Find an in-stock keyboard for less than a given budget, then check whether the name, price and availability match across HTML, Markdown and MCP.

## Try the demo

The [two keyboards](https://agent-ready-store.anete-dev.workers.dev/?query=keyboard) cost €89.99 and €119.99. Try these three runs in order.

| Scenario | Expected outcome |
| --- | --- |
| [Under €100](https://agent-ready-store.anete-dev.workers.dev/readiness?budget=100) | The Mechanical Keyboard qualifies. Name, price and availability agree across all three representations. |
| [Under €89.99](https://agent-ready-store.anete-dev.workers.dev/readiness?budget=89.99) | No match. Exactly €89.99 is too much when the request says “under €89.99”. |
| [Under €100 with a simulated pricing error](https://agent-ready-store.anete-dev.workers.dev/readiness?budget=100&simulate=true) | The journey completes, but the price check fails and the dashboard withholds the recommendation. |

The last run changes the price to €0.90 only in the evaluator’s copy of Markdown. You can keep the store open in another tab to see that the public price stays the same.

## How it works

1. The evaluator reads the [MCP Server Card](https://agent-ready-store.anete-dev.workers.dev/.well-known/mcp/server-card.json), checks the endpoint and lists the tools.
2. It calls `search_products` with `keyboard`, validates the structured result with Zod and selects the first in-stock keyboard below the budget. Prices are stored as integer euro cents.
3. If a product qualifies, it calls `get_product_details` using the selected ID and checks that the details agree with the search result.
4. It requests HTML and Markdown concurrently, locates that product by ID and compares its name, displayed price and availability with the MCP result.

I used the MCP TypeScript client to make real tool calls and wrote the selection rules in TypeScript so I could repeat the same test. No LLM or API key is needed. The dashboard calls the Worker’s own request handlers through `ctx.exports`, so it doesn’t test the public network or CDN.

## Discovery and WebMCP

I used [Is It Agent Ready?](https://isitagentready.com/) throughout development. The store scored **8/100** on my first scan and **67/100** after I added crawler rules, discovery links and MCP metadata. After I added declarative WebMCP to the search form, the scan on 17 December 2026 reported **75/100 (Level 4, Agent-Integrated)**.

The scanner still couldn’t validate DNSSEC for DNS-based agent discovery. It also found no Agent Skills index or Agentic Resource Discovery (ARD) manifest. Commerce wasn’t assessed.

The most useful discovery test for me was the difference between knowing the MCP endpoint and finding it. I could already call the tools by supplying `/mcp` to the MCP Inspector. The dashboard now starts from the site origin and reads the server card to find the endpoint.

## Interfaces

| Interface | How to use it |
| --- | --- |
| `GET /?query=keyboard` | Search by name or description. HTML is the default. Request Markdown with `Accept: text/markdown`. |
| `/mcp` | Connect an MCP client using Streamable HTTP. Tools are `list_products`, `search_products` and `get_product_details`. See the [tool documentation](https://agent-ready-store.anete-dev.workers.dev/docs). |
| WebMCP | The search form declares one tool, `search_products`. It submits the same GET request as a manual search. The tests check the markup. I haven’t verified an agent invoking it in a compatible browser. |
| Discovery | `/robots.txt`, `/sitemap.xml`, `/.well-known/api-catalog` and `/.well-known/mcp/server-card.json`. Storefront responses link to the API catalog. |

## Run locally

Use a current Node.js LTS release with npm. From the repository root, run

```sh
cd worker
npm ci
npm run dev
```

Open [the local dashboard](http://localhost:8787/readiness). To inspect the two interfaces from another terminal, try

```sh
curl -H "Accept: text/markdown" "http://localhost:8787/?query=keyboard"
npx @modelcontextprotocol/inspector --cli http://localhost:8787/mcp --transport http --method tools/list
```

In Windows PowerShell, use `curl.exe` for the first command.

## Verify and deploy

Run these checks from `worker/`. The Vitest suite exercises catalog logic, rendering, MCP calls and dashboard outcomes using the Workers test runtime.

```sh
npx tsc --noEmit
npx tsc --noEmit -p test/tsconfig.json
npm test -- --run
```

To publish to your own Cloudflare account, review the Worker name in `wrangler.jsonc`, authenticate with Wrangler and run `npm run deploy` from `worker/`.

## What I’d improve next

All three views could agree on the wrong price. That’s why I also wrote a test that checks the Mechanical Keyboard against a known price of 8,999 cents. The catalog is static and read-only, so the task ends at a recommendation.

- Run the same task with an LLM and compare its tool choices and final answer with the repeatable test.
- Handle clients that rank or explicitly reject formats. Today the Worker looks for `text/markdown` anywhere in the `Accept` header.
- Replace the template-specific extractors with HTML and Markdown parsers before trying the checker on other stores.
