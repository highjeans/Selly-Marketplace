import Button from '../common/Button';
import SeperatedComponents from '../common/SeperatedComponents';
import { CircleUser } from 'lucide-react';
import PriceInPM from '../common/PriceInPM';
import Rating from '../common/Rating';
import ExpandingText from '../common/ExpandingText';
import { OfferDTO } from '@/lib/types/OfferDTO';

// not final, just a bunch of test structs
export interface Offer {
    product_name: string;
    offerMakerName: string;
    message: string;
    price: number;
    image_uri: string;
}

export interface OfferCardProps {
    offer: OfferDTO;
    highlight?: string
}

// TODO: convert to DTO and fetch requests
export const OfferCard: React.FC<OfferCardProps> = ({
    offer, highlight
}): React.ReactNode => {
    const container = (content: React.ReactNode): React.ReactNode => {
        return (
            <div className="bg-primary-5 flex overflow-hidden rounded-xl duration-200 ease-in-out">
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
                {offer.offerMakerid}
            </p>
        </div>,
        <Rating rating={3} starClassName={iconsSize} />,
    ];

    const buttonCN = 'px-5 py-3 font-bold w-full';
    const contents = (
        <div className="flex w-full flex-col sm:flex-row">
            <img
                className="h-40 w-full object-cover sm:h-full sm:w-42"
                src="https://picsum.photos/500/300"
                height="200"
            ></img>
            <div className="w-full p-3">
                <p className="text-secondary-1 text-lg font-semibold">
                    {offer.listingPubID}
                </p>
                <PriceInPM
                    price={offer.price}
                    paymentMethod={offer.paymentMethod}
                />
                <ExpandingText
                    className="px-1 py-1"
                    text={offer.message || 'No message'}
                    bolding={highlight}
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
    );
    return container(contents);
};

export default OfferCard;
