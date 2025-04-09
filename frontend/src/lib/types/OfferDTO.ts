import { PaymentMethod } from '@/lib/types/misc';

export enum OfferState {
    PENDING = 'PENDING',
    ACCEPTED = 'ACCEPTED',
    DECLINED = 'DECLINED',
}

export type OfferCardDTO = {
    offerId: string;
    price: number;
    paymentMethod: PaymentMethod;
    listingTitle: string;
    makerID: string;
    makerName: string;
    makerRating: number;
    message: string;
    listingPubID: string;
    offerState: OfferState;
};

export type OfferPage = {
    offers: OfferCardDTO[];
    elemCount: number;
    pageCount: number;
    error: string;
};
