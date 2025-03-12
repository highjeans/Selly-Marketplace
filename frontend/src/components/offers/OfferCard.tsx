import Button from '../common/Button';
import React from 'react';

// not final, just a test struct
export interface Offer {
    product_name: string;
    user: string;
    message: string;
    price: number;
    image_uri: string;
}

export interface OfferCardProps {
    offer: Offer;
}

export const OfferCard: React.FC<OfferCardProps> = ({ offer }) => {
    const container = (content: React.ReactNode) => {
        return (
            <div className="bg-primary-3 border-secondary-1 rounded-lg px-3 py-3">
                {content}
            </div>
        );
    };

    const adjustmessage = (message: string) => {
        if (message == '') {
            return 'No message';
        } else {
            return `“${message}”`;
        }
    };

    const buttonCN = 'px-5 py-2 font-bold w-full';
    const test = (
        <div className="flex flex-row justify-between">
            <div className="flex flex-row gap-2">
                <img
                    className="block rounded-lg"
                    src={offer.image_uri}
                    height="200"
                ></img>
                <div>
                    <p className="text-secondary-1 text-lg font-semibold">
                        {offer.product_name}
                    </p>
                    <div className="flex flex-row items-end gap-1">
                        <p className="text-secondary-1 text-5xl font-black">
                            {' '}
                            £{offer.price}
                        </p>
                        <p className="text-secondary-1 mb-1">in Cash</p>
                    </div>
                    <p className="text-secondary-2 italic">
                        {adjustmessage(offer.message)}
                    </p>
                </div>
            </div>
            <div className="flex flex-col gap-1">
                <Button variant="primary" className={buttonCN}>
                    Accept
                </Button>
                <Button variant="tertiary" className={buttonCN}>
                    Counter
                </Button>
                <Button variant="secondary" className={buttonCN}>
                    Decline
                </Button>
            </div>
        </div>
    );
    return container(test);
};

export default OfferCard;
