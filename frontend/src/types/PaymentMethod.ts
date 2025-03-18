export enum PaymentMethod {
    CASH = 'CASH',
    PAYPAL = 'PAYPAL',
}
export function PMToString(pm: PaymentMethod): string {
    if (!pm) return pm;
    return pm[0] + pm.substring(1).toLowerCase();
}
