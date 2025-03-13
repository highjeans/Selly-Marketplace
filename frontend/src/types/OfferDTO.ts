export interface OfferDTO {
    offerid: string;
    offerMakerid: string;
    message: string;
    state: OfferState;
}

export enum OfferState {
    PENDING,
    ACCEPTED,
    DECLINED,
}
