import { describe, expect, it } from 'vitest';
import {
	checkStock,
	getProductDetails,
	searchProducts,
} from '../src/catalog';

describe('product catalog', () => {
	it('finds products by name', () => {
		const result = searchProducts('mouse');

		expect(result).toHaveLength(1);
		expect(result[0].id).toBe('mouse-1');
	});

	it('filters products by maximum price', () => {
		const result = searchProducts('', 60);

		expect(result.map((product) => product.id)).toEqual([
			'headphones-1',
			'mouse-1',
		]);
	});

	it('gets details for an existing product', () => {
		const result = getProductDetails('keyboard-1');

		expect(result).toMatchObject({
			id: 'keyboard-1',
			name: 'Keyboard',
			price: 79.99,
		});
	});

	it('reports an existing product with no stock', () => {
		const result = checkStock('mouse-1');

		expect(result).toEqual({
			found: true,
			productId: 'mouse-1',
			quantity: 0,
			inStock: false,
		});
	});

	it('reports an unknown product', () => {
		const result = checkStock('unknown-1');

		expect(result).toEqual({
			found: false,
			code: 'PRODUCT_NOT_FOUND',
			message: "No product exists with id 'unknown-1'.",
		});
	});
});