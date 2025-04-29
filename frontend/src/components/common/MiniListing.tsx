import { PublicListing } from '@/lib/types/Listing';
import { OfferCardDTO, OfferState } from '@/lib/types/OfferDTO';
import env from '@/lib/env';
import Image from '@/components/common/Image';
import Button from './Button';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { Loading } from './Loading';
import highlight from '@/lib/highlight';
import { HttpError, PaymentMethod, SearchType } from '@/lib/types/misc';
import PriceInPM from './PriceInPM';
import ExpandingText from './ExpandingText';
import { useAuth } from '@/hooks/useAuth';
import { twMerge } from 'tailwind-merge';
import Rating from './Rating';
import SeperatedComponents from './SeperatedComponents';
import { TagsViewer } from '../Tagging';
import { Link, useNavigate } from 'react-router';
import PlaceHolderImage from './PlaceHolderImage';
import { BookmarkMinus, Coins } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import NewOfferDialogue from '../offers/NewOfferDialogue';

type MiniListingProps =
    | { type: 'offer'; offer: OfferCardDTO }
    | { type: 'watchlist'; listing: PublicListing }
    | {
          type: 'search';
          listing: PublicListing;
          searchType: SearchType;
          searchFor: string;
      };

type MiniListingDetails = {
    title: string | React.ReactNode;
    price: number;
    paymentMethod?: PaymentMethod;
    text: string;
    pubID: string;
    creatorID: string;
    creatorRating: number;
    buttons?: React.ReactNode;
    descHighlight?: string;
    tags?: React.ReactNode;
};

function handleCases(props: MiniListingProps): MiniListingDetails {
    const buttonCN = 'px-5 py-3 font-bold w-full';

    switch (props.type) {
        case 'offer': {
            const buttons = (
                <OfferButtons
                    offerId={props.offer.offerId}
                    offerState={props.offer.offerState}
                    makerID={props.offer.makerID}
                    className={buttonCN}
                />
            );

            return {
                title: props.offer.listingTitle,
                price: props.offer.price,
                paymentMethod: props.offer.paymentMethod,
                text: props.offer.message,
                pubID: props.offer.listingPubID,
                creatorID: props.offer.makerID,
                creatorRating: props.offer.makerRating,
                //  TODO: possibly better way to remove the top padding than this?
                //  Could check if react node is null
                buttons:
                    props.offer.offerState === OfferState.PENDING ? (
                        <div className="mt-3 flex min-w-40 flex-row justify-between gap-1">
                            {buttons}
                        </div>
                    ) : (
                        buttons
                    ),
            };
        }
        case 'watchlist': {
            const tags = props.listing.tags.slice(0, 5);
            const isShort = tags.length < props.listing.tags.length;
            return {
                title: props.listing.title,
                price: props.listing.askingPrice,
                text: props.listing.description,
                pubID: props.listing.publicId,
                creatorID: props.listing.authorId || 'N/A',
                creatorRating: 1.0, // TODO: Pass rating or something
                tags: (
                    <TagsViewer
                        tags={props.listing.tags}
                        isTruncated={isShort}
                    />
                ),
                buttons: (
                    <WatchlistButtons
                        pubID={props.listing.publicId}
                        title={props.listing.title}
                        askingPrice={props.listing.askingPrice}
                    />
                ),
            };
        }
        case 'search': {
            const title =
                props.searchType != SearchType.Title ? (
                    props.listing.title
                ) : (
                    <>{highlight(props.listing.title, props.searchFor)}</>
                );
            const fn =
                props.searchType != SearchType.Tag ||
                props.searchFor.trim().length === 0
                    ? undefined
                    : (name: string) => name.indexOf(props.searchFor) != -1;

            const tags = props.listing.tags.slice(0, 5);
            const isShort = tags.length < props.listing.tags.length;
            return {
                title,
                price: props.listing.askingPrice,
                text: props.listing.description,
                pubID: props.listing.publicId,
                creatorID: props.listing.authorId || 'N/A',
                // TODO: Either retrieve it with a query and use it or figure out how to avoid having this field with @droshux
                // Listings will for now display the max amount for the rating of the maker
                creatorRating: 1.0,
                descHighlight:
                    props.searchType === SearchType.Description
                        ? props.searchFor
                        : undefined,
                tags: (
                    <TagsViewer
                        tags={tags}
                        highlight={fn}
                        isTruncated={isShort}
                    />
                ),
            };
        }
    }
}

const MiniListing: React.FC<MiniListingProps> = (props) => {
    const info = handleCases(props);

    // Incredibly jank way to let images expand without overflowing or
    // stretching the container.
    const left = useRef<HTMLDivElement>(null);
    const right = useRef<HTMLDivElement>(null);
    const [imgHeight, setImgHeight] = useState('calc(var(--spacing)*48)');
    const updateHeight = () => {
        if (!right.current) return;
        const px = right.current.clientHeight + 1 + 'px';
        setImgHeight(`max(${px},calc(var(--spacing)*48))`);
    };
    useEffect(() => {
        updateHeight();
        if (!left.current) return;
        if (!window.matchMedia('(width >= 40rem)').matches) return;
        left.current.style.height = imgHeight;
    }, [
        imgHeight,
        right.current?.clientHeight,
        window.matchMedia('(width >= 40rem)').matches,
    ]);

    return (
        <div className="bg-primary-5 relative flex w-full flex-col rounded-xl sm:flex-row">
            <Thumbnail ref={left} pubId={info.pubID} />

            <div
                ref={right}
                className="border-secondary-5 flex h-full min-h-48 w-full flex-col rounded-br-xl rounded-bl-xl border-x-1 border-b-1 p-3 sm:rounded-tr-xl sm:rounded-bl-none sm:border-t-1 sm:border-l-0"
            >
                <Link
                    to={`/listings/${info.pubID}`}
                    className="text-secondary-1 text-lg font-semibold decoration-2 hover:underline"
                >
                    {info.title}
                </Link>
                <PriceInPM
                    price={info.price}
                    paymentMethod={info.paymentMethod}
                />
                {
                    // expanding text can take up space causing weird layouts if text is not set

                    info.text && (
                        <ExpandingText
                            text={info.text}
                            bolding={info.descHighlight}
                            onToggle={updateHeight}
                        />
                    )
                }
                <div className="max-h-fit min-h-5">{info.tags}</div>
                <UserInfo
                    creatorId={info.creatorID}
                    rating={info.creatorRating}
                    className="mt-auto"
                />
                {info.buttons || <div></div>}
            </div>
        </div>
    );
};

const imageStyle = twMerge(
    'overflow-hidden min-h-48 h-48 w-full rounded-tl-xl rounded-tr-xl sm:min-w-52 sm:max-w-52 sm:h-full sm:object-cover sm:rounded-bl-xl sm:rounded-tr-none'
);
const Thumbnail = React.forwardRef<HTMLDivElement, { pubId: string }>(
    ({ pubId }, ref) => {
        const { data, status } = useQuery({
            queryKey: `listing-thumbnail/${pubId}`,
            queryFn: async () => {
                const url = `${env.VITE_API_URL}/listing-pictures/listing/${pubId}`;
                const res = await fetch(url);

                if (!res.ok) return;
                const json = (await res.json()) as {
                    id: string;
                    picture: string;
                    position: number;
                }[];
                if (json.length > 0) {
                    const first = json.sort(
                        (a, b) => a.position - b.position
                    )[0];
                    return first.picture;
                }
            },
        });

        const Contents = () => {
            switch (status) {
                case 'loading':
                    return <Loading className="bg-secondary-5" />;
                case 'error':
                    return <NoData />;
                default:
                    return data ? (
                        <ImageBG data={data} pubid={pubId} />
                    ) : (
                        <NoData />
                    );
            }
        };

        return (
            <div ref={ref} className={imageStyle}>
                <Contents />
            </div>
        );
    }
);

const NoData = () => (
    <PlaceHolderImage className={'bg-secondary-5 ' + imageStyle} />
);

const ImageBG = ({ data, pubid }: { data: string; pubid: string }) => (
    <Link to={`/listings/${pubid}/pictures`} className={imageStyle}>
        <Image
            src={`data:image/png;base64,${data}`}
            className="relative h-full w-full object-cover"
            fallback={<NoData />}
            alt="listing preview image"
        />
    </Link>
);

const UserInfo: React.FC<{
    creatorId: string;
    rating: number;
    className?: string;
}> = ({ creatorId: makerId, className = '', rating }) => {
    const { isLoggedIn } = useAuth();
    // since rating is sent as an average going from 0 to 1 we need to normalize it to a number between 0-5
    const rating5 = rating * 5;

    const { data } = useQuery<
        | { displayName: string; profileImage: string; imageType: string }
        | undefined,
        HttpError
    >({
        queryKey: ['minilisting', 'profile', makerId],
        queryFn: async () => {
            // Do not fetch data of users if not logged in.
            if (!isLoggedIn()) return;
            const res = await fetch(`${env.VITE_API_URL}/profiles/${makerId}`);

            if (!res.ok)
                throw new HttpError((await res.json()).error, res.status);

            return res.json();
        },
    });

    const iconsSize = 'h-5 w-5';
    const items = [
        <Link
            className="group decoration-secondary-1 flex flex-row items-center justify-center gap-1 decoration-2"
            to={`/profile/${makerId}`}
        >
            <Image
                src={
                    data && `data:${data.imageType};base64,${data.profileImage}`
                }
                // TODO: Fix icon refreshing on focus for some odd reason
                fallback={
                    <div
                        className={
                            'bg-primary-1 text-primary-4 flex items-center justify-center rounded-full ' +
                            iconsSize
                        }
                        style={{ fontSize: 11 }}
                    >
                        {isLoggedIn()
                            ? data?.displayName.toUpperCase()[0] || '?'
                            : '?'}
                    </div>
                }
                forceFallback={!isLoggedIn()}
                className={twMerge(iconsSize, 'rounded-full')}
                alt="Profile picture of the listing's owner"
                key={makerId}
            />
            <p className="text-secondary-1 line-clamp-1 font-semibold decoration-2 group-hover:underline">
                {data?.displayName || 'Anonymous'}
            </p>
        </Link>,
        <Rating rating={rating5} starClassName={iconsSize} />,
    ];
    return (
        <SeperatedComponents
            components={items}
            separator={<p className="text-secondary-1">|</p>}
            className={twMerge('items-center py-1', className)}
        />
    );
};

const OfferButtons: React.FC<{
    offerState: OfferState;
    makerID: string;
    offerId: string;
    className: string;
}> = ({ offerState, className, makerID, offerId }) => {
    // accept and decline buttons
    const { token, user } = useAuth();

    const qc = useQueryClient();
    const req = (method: string, url: string) => {
        return async (): Promise<Response> => {
            const res: Response = await fetch(
                env.VITE_API_URL + '/offer/' + url + offerId,
                {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: 'Bearer ' + token,
                    },
                    method: method,
                }
            );
            if (!res.ok) {
                throw new Error((await res.text()) || 'Unknown error');
            }
            // invalidate query cache
            qc.invalidateQueries({ queryKey: ['offer'] });
            return res;
        };
    };
    const redirect = useNavigate();

    if (!user) {
        return null;
    }
    const userid = user.id;

    // If offer is pending and makerId and offermaker are the same then display delete button
    return offerState === OfferState.PENDING ? (
        makerID === userid ? (
            <Button
                variant="primary"
                className={className}
                onClick={() => {
                    toast.promise(req('DELETE', ''), {
                        loading: 'Deleting offer...',
                        success: 'Deleted offer!',
                        error: (e: Error) => {
                            return e.message;
                        },
                    });
                }}
            >
                Delete
            </Button>
        ) : (
            <>
                <Button
                    variant="primary"
                    className={className}
                    onClick={() => {
                        toast.promise(req('POST', 'accept/'), {
                            // possibly make these messages more unique?
                            loading: 'Accepting offer...',
                            success: 'Accepted offer!',
                            error: (e: Error) => {
                                return e.message;
                            },
                        });
                    }}
                >
                    Accept
                </Button>
                <Button
                    variant="tertiary"
                    onClick={() => redirect(`/messages/${makerID}`)}
                    className={className}
                >
                    Message
                </Button>
                <Button
                    variant="secondary"
                    className={className}
                    onClick={() => {
                        toast.promise(req('POST', 'decline/'), {
                            // possibly make these messages more unique?
                            loading: 'Declining offer...',
                            success: 'Declined offer!',
                            error: (e: Error) => {
                                return e.message;
                            },
                        });
                    }}
                >
                    Decline
                </Button>
            </>
        )
    ) : null;
};

const WatchlistButtons: React.FC<{
    pubID: string;
    title: string;
    askingPrice: number;
}> = ({ pubID, title, askingPrice }) => {
    const { token } = useAuth();
    const queryClient = useQueryClient();
    const [offerOpen, setOfferOpen] = useState<boolean>(false);

    const unwatchMutation = useMutation({
        mutationFn: async () => {
            const res = await fetch(`${env.VITE_API_URL}/watchlist/${pubID}`, {
                method: 'DELETE',
                headers: {
                    Authorization: 'Bearer ' + token,
                },
            });

            if (!res.ok) throw new HttpError(res.statusText, res.status);
        },
        onSuccess: () => {
            queryClient.invalidateQueries('watchlist');
            queryClient.invalidateQueries({
                queryKey: ['listings', pubID, 'watched'],
            });
        },
    });
    return (
        <div className="flex gap-2">
            <Button
                onClick={() => unwatchMutation.mutate()}
                variant="tertiary"
                className="flex min-w-fit flex-grow basis-0 items-center justify-center px-4"
            >
                <BookmarkMinus
                    size={16}
                    className="mr-2"
                    aria-label="Remove from watchlist."
                />
                Unwatch
            </Button>
            <Button
                variant="secondary"
                className="flex min-w-fit flex-grow basis-0 items-center justify-center px-4"
                onClick={() => setOfferOpen(true)}
            >
                <Coins
                    aria-label="Send offer icon"
                    size="16"
                    className="mr-2"
                />
                Send Offer
            </Button>
            <NewOfferDialogue
                listingID={pubID}
                isOpen={offerOpen}
                onClose={() => setOfferOpen(false)}
                listingName={title}
                askingPrice={askingPrice}
            />
        </div>
    );
};

export default MiniListing;
