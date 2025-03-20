import Button from '../common/Button';
import SeperatedComponents from '../common/SeperatedComponents';
import { CircleUser, Loader2 } from 'lucide-react';
import { PaymentMethod } from '@/types/PaymentMethod';
import PriceInPM from '../common/PriceInPM';
import Rating from '../common/Rating';
import ExpandingText from '../common/ExpandingText';
import { OfferDTO, OfferState } from '@/types/OfferDTO';
import { useAuth } from '@/hooks/useAuth';
import { z } from 'zod';
import { useQuery } from 'react-query';
import env from '@/lib/env';
import { HttpError } from '@/pages/listings/listing';
import PlaceHolderImage from '../common/PlaceHolderImage';
import { Link, useNavigate } from 'react-router';

const ZOfferCardDTO = z.object({
    listingTitle: z.string(),
    makerName: z.string(),
    makerRating: z.number(),
    listingPicture: z.nullable(z.string()),
});

type OfferCardDTO = z.infer<typeof ZOfferCardDTO>;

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
}

export const OfferCard: React.FC<OfferCardProps> = ({
    offer,
    ...props
}): React.ReactNode => {
    const container = (content: React.ReactNode): React.ReactNode => {
        return (
            <div
                className="bg-primary-5 flex overflow-hidden rounded-xl duration-200 ease-in-out"
                {...props}
            >
                {content}
            </div>
        );
    };

    const { token } = useAuth();
    const redirect = useNavigate();

    const { isLoading, data, error } = useQuery<OfferCardDTO>({
        queryKey: ['offer', 'card', offer.offerid],
        queryFn: async () => {
            console.log(offer.offerid);
            const res = await fetch(
                env.VITE_API_URL + '/offer/card/' + offer.offerid,
                {
                    headers: {
                        Authorization: 'Bearer ' + token,
                    },
                }
            );

            if (!res.ok) throw new HttpError(res.statusText, res.status);
            return res.json();
        },
        retry: false,
    });

    if (isLoading) {
        return container(
            <div className="flex flex-grow items-center justify-center">
                <Loader2 size="32" className="text-primary-1 animate-spin" />
            </div>
        );
    }

    if (error) {
        return container(
            <p className="text-secondary-1 p-2 text-center">
                {error instanceof HttpError
                    ? `Failed to retrieve offer: ${error.code}`
                    : 'Unexpected error occured while retrieving the offer'}
            </p>
        );
    }

    // actual content
    const iconsSize = 'h-5 w-5';
    const information: React.ReactNode[] = [
        // user
        <div className="flex flex-row items-center gap-1">
            <Link
                className="text-secondary-1 line-clamp-1 flex flex-row items-center gap-1 font-semibold decoration-2 hover:underline"
                to={
                    // TODO: set this link to point to the actual user's profile, currently the param id on this routing is not used
                    // Also this is could be better structured as html
                    '/profile/' + offer.offerMakerid
                }
            >
                <CircleUser className={iconsSize} />
                {data!.makerName}
            </Link>
        </div>,
        <Rating rating={data!.makerRating} starClassName={iconsSize} />,
    ];

    const buttonCN = 'px-5 py-3 font-bold w-full';
    const imageCN = 'h-40 w-full object-cover sm:h-full sm:w-64';
    const listingURL = '/listings/' + offer.listingPubID;

    const contents = (
        <div className="flex w-full flex-col sm:flex-row">
            <Link to={listingURL}>
                {data!.listingPicture ? (
                    <img
                        className={imageCN}
                        src={'data:image/png;base64,' + data!.listingPicture}
                        height="200"
                    ></img>
                ) : (
                    <PlaceHolderImage className={imageCN} />
                )}
            </Link>
            <div className="border-secondary-5 sm:rounded-bl-0 w-full rounded-br-xl rounded-bl-xl border-r-2 border-b-2 border-l-2 p-3 sm:rounded-tr-xl sm:border-t-2 sm:border-l-0">
                <Link
                    className="text-secondary-1 text-lg font-semibold decoration-2 hover:underline"
                    to={listingURL}
                >
                    {data!.listingTitle}
                </Link>
                <PriceInPM
                    price={offer.price}
                    paymentMethod={offer.paymentMethod}
                />
                <ExpandingText
                    className="px-1 py-1"
                    text={offer.message || 'No message'}
                />
                <SeperatedComponents
                    components={information}
                    separator={<p className="text-secondary-1">|</p>}
                    className="items-center"
                />
                {offer.state === OfferState.PENDING && (
                    <div className="mt-3 flex min-w-40 flex-row justify-between gap-1">
                        <Button variant="primary" className={buttonCN}>
                            Accept
                        </Button>
                        <Button
                            variant="tertiary"
                            onClick={() =>
                                redirect(`/messages/${offer.offerMakerid}`)
                            }
                            className={buttonCN}
                        >
                            Message
                        </Button>
                        <Button variant="secondary" className={buttonCN}>
                            Decline
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
    return container(contents);
};

export default OfferCard;
