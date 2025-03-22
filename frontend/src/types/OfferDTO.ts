import { z } from 'zod';
const zuuid = z.string().length(36);

export enum OfferState {
    PENDING,
    ACCEPTED,
    DECLINED,
}

export const ZOfferDTO = z.object({
    offerid: zuuid,
    offerMakerid: zuuid,
    message: z.string().max(512),
    state: z.nativeEnum(OfferState),
});

export interface OfferDTO {
    offerid: string;
    offerMakerid: string;
    message: string;
    state: OfferState;
}
