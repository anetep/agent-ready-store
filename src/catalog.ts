export type Product = {
	id: string;
	name: string;
	description: string;
	price: number;
	currency: string;
	quantity: number;
};

export type StockResult =
	| {
			found: true;
			productId: string;
			quantity: number;
			inStock: boolean;
	  }
	| {
			found: false;
			code: 'PRODUCT_NOT_FOUND';
			message: string;
	  };
      

export const products: Product[] = [
	{
		id: 'headphones-1',
		name: 'Headphones',
		description: 'Wireless noise-cancelling headphones',
		price: 59.99,
		currency: 'EUR',
		quantity: 5,
	},
	{
		id: 'keyboard-1',
		name: 'Keyboard',
		description: 'Mechanical keyboard',
		price: 79.99,
		currency: 'EUR',
		quantity: 3,
	},
	{
		id: 'mouse-1',
		name: 'Mouse',
		description: 'Ergonomic wireless mouse',
		price: 29.99,
		currency: 'EUR',
		quantity: 0,
	},
];

export function searchProducts(
	query: string,
	maxPrice?: number,
): Product[] {
	const normalizedQuery = query.trim().toLowerCase();

	return products.filter((product) => {
		const matchesQuery =
			normalizedQuery.length === 0 ||
			product.name.toLowerCase().includes(normalizedQuery) ||
			product.description.toLowerCase().includes(normalizedQuery);

		const matchesPrice =
			maxPrice === undefined || product.price <= maxPrice;

		return matchesQuery && matchesPrice;
	});
}

export function getProductDetails(
	productId: string,
): Product | undefined {
	return products.find((product) => product.id === productId);
}

export function checkStock(productId: string): StockResult {
	const product = getProductDetails(productId);

	if (product === undefined) {
		return {
			found: false,
			code: 'PRODUCT_NOT_FOUND',
			message: `No product exists with id '${productId}'.`,
		};
	}

	return {
		found: true,
		productId: product.id,
		quantity: product.quantity,
		inStock: product.quantity > 0,
	};
}



export default {


} satisfies ExportedHandler<Env>;