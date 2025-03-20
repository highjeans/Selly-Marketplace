import { z } from 'zod';
import { PaymentMethod } from './PaymentMethod';
const zuuid = z.string().length(36);

export enum OfferState {
    PENDING = 'PENDING',
    ACCEPTED = 'ACCEPTED',
    DECLINED = 'DECLINED',
}

export const ZOfferDTO = z.object({
    offerid: zuuid,
    offerMakerid: zuuid,
    price: z.number().gt(0),
    paymentMethod: z.nativeEnum(PaymentMethod),
    message: z.string().max(512),
    state: z.nativeEnum(OfferState),
    listingPubID: z.string().length(6),
    madeAt: z.date(),
});

export type OfferDTO = z.infer<typeof ZOfferDTO>;
