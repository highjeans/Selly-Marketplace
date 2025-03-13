import Button from '../common/Button';
import SeperatedComponents from '../common/SeperatedComponents';
import { CircleUser } from 'lucide-react';
import { PaymentMethod } from '@/types/PaymentMethod';
import PriceInPM from '../common/PriceInPM';
import Rating from '../common/Rating';
import ExpandingText from '../common/ExpandingText';

// not final, just a bunch of test structs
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

// TODO: convert to DTO and fetch requests
export const OfferCard: React.FC<OfferCardProps> = ({
    offer,
}): React.ReactNode => {
    const container = (content: React.ReactNode): React.ReactNode => {
        return (
            <div className="bg-primary-3 hover:border-primary-2 rounded-lg border-3 border-transparent px-3 py-3 transition-all duration-200 ease-in-out">
                {content}
            </div>
        );
    };

    const iconsSize = 'h-5 w-5';
    const information: React.ReactNode[] = [
        // user
        <div className="flex flex-row items-center gap-1">
            <CircleUser className={'text-secondary-1 ' + iconsSize} />
            <p className="text-secondary-1 line-clamp-1 font-semibold">
                {offer.user}
            </p>
        </div>,
        <Rating rating={3} starClassName={iconsSize} />,
    ];

    const buttonCN = 'px-5 py-3 font-bold w-full';
    const contents = (
        <div className="flex flex-row justify-between gap-6">
            <div className="flex w-full flex-row gap-3">
                <img
                    className="h-full w-42 rounded-lg object-cover"
                    src={offer.image_uri}
                    height="200"
                ></img>
                <div className="w-full">
                    <p className="text-secondary-1 text-lg font-semibold">
                        {offer.product_name}
                    </p>
                    <PriceInPM
                        price={offer.price}
                        paymentMethod={PaymentMethod.CASH}
                    />
                    <ExpandingText
                        className="bg-primary-3 px-1 py-1"
                        text={offer.message || 'No message'}
                    />
                    <SeperatedComponents
                        components={information}
                        separator={<p className="text-secondary-1">|</p>}
                        className="items-center"
                    />
                    <div className="mt-3 flex min-w-40 flex-row justify-between gap-1">
                        <Button variant="primary" className={buttonCN}>
                            Accept
                        </Button>
                        <Button variant="tertiary" className={buttonCN}>
                            {/* TODO: 
                                Link to /messages/new?recepient=<id of the recepient>*/}
                            Message
                        </Button>
                        <Button variant="secondary" className={buttonCN}>
                            Decline
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
    return container(contents);
};

export default OfferCard;
