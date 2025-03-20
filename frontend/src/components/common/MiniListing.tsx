import { PublicListing } from '@/lib/types/Listing';
import { OfferDTO } from '@/lib/types/OfferDTO';
import env from '@/lib/env';
import Image from '@/components/common/Image';
import Button from './Button';
import { useQuery } from 'react-query';
import { Loading } from './Loading';
import highlight from '@/lib/highlight';
import { SearchType } from '@/lib/types/misc';
import PriceInPM from './PriceInPM';
import ExpandingText from './ExpandingText';
import { useAuth } from '@/hooks/useAuth';
import { twMerge } from 'tailwind-merge';
import Rating from './Rating';
import SeperatedComponents from './SeperatedComponents';
import { TagsViewer } from '../Tagging';

type MiniListingProps =
    | { type: 'offer'; offer: OfferDTO }
    | {
          type: 'search';
          listing: PublicListing;
          searchType: SearchType;
          searchFor: string;
      };

const MiniListing: React.FC<MiniListingProps> = (props) => {
    const title = (() => {
        switch (props.type) {
            case 'offer':
                return 'TODO: Get title for offers!';
            case 'search':
                return props.searchType != SearchType.Title ? (
                    props.listing.title
                ) : (
                    <>{highlight(props.listing.title, props.searchFor)}</>
                );
        }
    })();

    const buttonCN = 'px-5 py-3 font-bold w-full';
    const [price, text, buttons] = (() => {
        switch (props.type) {
            case 'offer':
                return [
                    props.offer.price,
                    props.offer.message,
                    <div className="mt-3 flex min-w-40 flex-row justify-between gap-1">
                        <OfferButtons offer={props.offer} css={buttonCN} />,
                    </div>,
                ];
            case 'search':
                return [props.listing.askingPrice, props.listing.description];
        }
    })();

    const descHighlight =
        props.type === 'search' && props.searchType === SearchType.Description
            ? props.searchFor
            : undefined;

    const tags = () => {
        if (props.type === 'offer') return;
        const fn =
            props.searchType != SearchType.Tag ||
            props.searchFor.trim().length === 0
                ? undefined
                : (name: string) => name.indexOf(props.searchFor) != -1;
        return <TagsViewer tags={props.listing.tags} highlight={fn} />;
    };

    return (
        <div className="bg-primary-5 flex overflow-hidden rounded-xl">
            <div className="flex w-full flex-col items-center sm:flex-row">
                <Thumbnail {...props} />
                <div className="w-full content-center p-3">
                    <p className="text-secondary-1 text-lg font-semibold">
                        {title}
                    </p>
                    <PriceInPM
                        price={price}
                        paymentMethod={
                            props.type != 'offer'
                                ? undefined
                                : props.offer.paymentMethod
                        }
                    />
                    <ExpandingText text={text} bolding={descHighlight} />
                    {tags()}
                    <UserInfo {...props} />
                    {buttons}
                </div>
            </div>
        </div>
    );
};

const Thumbnail: React.FC<MiniListingProps> = (props) => {
    let pubID;
    switch (props.type) {
        case 'offer':
            pubID = props.offer.listingPubID;
            break;
        case 'search':
            pubID = props.listing.publicId;
            break;
    }

    const { data, status } = useQuery({
        queryKey: `listing-thumbnail/${pubID}`,
        queryFn: async () => {
            const url = `${env.VITE_API_URL}/listing-pictures/listing/${pubID}`;
            const res = await fetch(url);

            if (!res.ok) return;
            const json = (await res.json()) as {
                id: string;
                picture: string;
                position: number;
            }[];
            if (json.length > 0) {
                const first = json.sort((a, b) => a.position - b.position)[0];
                return first.picture;
            }
        },
    });

    switch (status) {
        case 'loading':
            return <Loading />;
        case 'error':
            return <NoData />;
        default:
            return data ? <ImageBG data={data} /> : <NoData />;
    }
};

const NoData = () => (
    <div className="flex w-full items-center justify-center sm:w-42">
        {' '}
        No image :({' '}
    </div>
);
const ImageBG = ({ data }: { data: string }) => (
    <div className="relative max-h-55 overflow-y-clip sm:h-full sm:w-42">
        <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
                backgroundImage: `url('data:image/png;base64,${data}')`,
                filter: 'blur(20px)',
                transform: 'scale(1.1)',
            }}
        />
        <Image
            src={`data:image/png;base64,${data}`}
            className="relative h-full w-full rounded-lg object-contain"
            fallback={<NoData />}
        />
    </div>
);

const UserInfo: React.FC<MiniListingProps> = (props) => {
    const { isLoggedIn } = useAuth();

    const [id, name] = (() => {
        switch (props.type) {
            case 'offer':
                return [props.offer.offerMakerid, 'TODO'];
            case 'search':
                return [
                    props.listing.authorId,
                    isLoggedIn()
                        ? props.listing.authorName || '?'
                        : 'Anonymous',
                ];
        }
    })();

    const iconsSize = 'h-5 w-5';
    const items = [
        <Image
            src={`${env.VITE_API_URL}/profiles/avatars/${id}`}
            fallback={
                <div className="bg-primary-1 text-primary-4 flex h-10 w-10 items-center justify-center rounded-full">
                    {isLoggedIn() ? name[0] : '?'}
                </div>
            }
            className={twMerge('rounded-full', iconsSize)}
        />,
        <p className="text-secondary-1 line-clamp-1 font-semibold">{name}</p>,
        <Rating rating={3} starClassName={iconsSize} />,
        '<-- TODO: Fetch rating from server',
    ];
    return (
        <SeperatedComponents
            components={items}
            separator={<p className="text-secondary-1">|</p>}
            className="items-center"
        />
    );
};

const OfferButtons: React.FC<{ offer: OfferDTO; css: string }> = ({
    offer,
    css,
}) => {
    return (
        <>
            <Button variant="primary" className={css}>
                Accept {offer.state}
            </Button>
            <Button variant="tertiary" className={css}>
                {/* TODO: 
                                Link to /messages/new?recepient=<id of the recepient>*/}
                Message
            </Button>
            <Button variant="secondary" className={css}>
                Decline
            </Button>
        </>
    );
};

export default MiniListing;
