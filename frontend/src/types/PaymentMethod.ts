export enum PaymentMethod {
    CASH = 'Cash',
    PAYPAL = 'PayPal',
}
export function PMToString(pm: PaymentMethod): string {
    return pm.toUpperCase();
}
