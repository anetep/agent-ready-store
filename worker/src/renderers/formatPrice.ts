const formatter = new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR"
});

export function formatPrice(priceInCents: number): string {
    return formatter.format(priceInCents / 100);
}