export type Category = "Keyboards" | "Mice" | "Accessories";
export type Product = {
    id: number,
    name: string,
    description: string,
    priceInCents: number,
    category: Category,
    stock: number
}

const products: readonly Product[] = [
    {
        id: 1,
        name: "Mechanical Keyboard",
        description: "Mechanical keyboard with tactile switches, customizable RGB lighting and a detachable USB-C cable.",
        priceInCents: 8999,
        category: "Keyboards",
        stock: 12
    },
    {
        id: 2,
        name: "Wireless Mouse",
        description: "Lightweight wireless mouse with Bluetooth connectivity, adjustable sensitivity and a rechargeable battery.",
        priceInCents: 3999,
        category: "Mice",
        stock: 8
    },
    {
        id: 3,
        name: "USB-C Hub",
        description: "Compact seven-in-one USB-C hub with HDMI, Ethernet, USB ports and power delivery support.",
        priceInCents: 4999,
        category: "Accessories",
        stock: 0
    },
    {
        id: 4,
        name: "Laptop Stand",
        description: "Adjustable aluminum laptop stand designed to improve posture and airflow during long working sessions.",
        priceInCents: 3499,
        category: "Accessories",
        stock: 15
    },
    {
        id: 5,
        name: "Ergonomic Keyboard",
        description: "Split ergonomic keyboard with a cushioned wrist rest designed to reduce strain during extended typing sessions.",
        priceInCents: 11999,
        category: "Keyboards",
        stock: 5
    }
]

export function getProductDetails(id: number) : Product | undefined{
    const product = products.find((product) => product.id === id)
    return product
}

export function searchProducts(query: string) : Product[] {
    const normalizedQuery = query.toLowerCase().trim()

    const result = products.filter((product) => {
        const name = product.name.toLowerCase().trim(); 
        const description = product.description.toLowerCase().trim(); 
        return name.includes(normalizedQuery) 
            || description.includes(normalizedQuery)
    })

    return result
}