import { z } from 'zod';
import { PaymentMethod } from '@/lib/types/misc';
const zuuid = z.string().length(36);

export enum OfferState {
    PENDING,
    ACCEPTED,
    DECLINED,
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

export const ZOfferCardDTO = z.object({
    price: z.number().gt(0),
    paymentMethod: z.nativeEnum(PaymentMethod),
    listingTitle: z.string(),
    makerid: zuuid,
    makerName: z.string(),
    makerRating: z.number(),
    message: z.string().max(512),
    listingPubID: z.string().length(6),
    listingPicture: z.nullable(z.string()),
    state: z.nativeEnum(OfferState),
});

export type OfferCardDTO = z.infer<typeof ZOfferCardDTO>;
