import {
	createExecutionContext,
	waitOnExecutionContext,
} from 'cloudflare:test';
import { env, exports } from 'cloudflare:workers';
import { describe, it, expect } from 'vitest';
import worker from '../src/index';

const IncomingRequest = Request<unknown, IncomingRequestCfProperties>;

describe('Agent-Ready Store worker', () => {
	it('serves the product catalog as HTML', async () => {
		const request = new IncomingRequest('https://example.com/');
		const ctx = createExecutionContext();

		const response = await worker.fetch(request, env, ctx);

		await waitOnExecutionContext(ctx);

		const body = await response.text();

		expect(response.status).toBe(200);
		expect(response.headers.get('content-type')).toContain('text/html');
		expect(body).toContain('Agent-Ready Store');
		expect(body).toContain('Headphones');
		expect(body).toContain('Keyboard');
		expect(body).toContain('Mouse');
	});

	it('returns 404 for an unknown path', async () => {
		const response = await worker.fetch(
			new IncomingRequest('https://example.com/unknown'),
			env,
			createExecutionContext(),
		);

		expect(response.status).toBe(404);
		expect(await response.text()).toBe('Not found');
	});

	it('serves the catalog through the Worker runtime', async () => {
		const response = await exports.default.fetch('https://example.com/');

		expect(response.status).toBe(200);
		expect(await response.text()).toContain('Agent-Ready Store');
	});

	it('serves Markdown when the client requests it', async () => {
	const request = new IncomingRequest('https://example.com/', {
		headers: {
			Accept: 'text/markdown',
		},
	});
	const ctx = createExecutionContext();

	const response = await worker.fetch(request, env, ctx);

	await waitOnExecutionContext(ctx);

	const body = await response.text();

	expect(response.status).toBe(200);
	expect(response.headers.get('content-type')).toContain('text/markdown');
	expect(response.headers.get('vary')).toBe('Accept');
	expect(body).toContain('# Agent-Ready Store');
	expect(body).toContain('Headphones');
});
});