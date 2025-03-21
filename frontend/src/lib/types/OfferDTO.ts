import { PaymentMethod } from '@/lib/types/misc';

export enum OfferState {
    PENDING = 'PENDING',
    ACCEPTED = 'ACCEPTED',
    DECLINED = 'DECLINED',
}

export type OfferCardDTO = {
    price: number;
    paymentMethod: PaymentMethod;
    listingTitle: string;
    makerid: string;
    makerName: string;
    makerRating: number;
    message: string;
    listingPubID: string;
    listingPicture: string | null;
    state: OfferState;
};
