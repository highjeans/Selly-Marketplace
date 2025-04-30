import Button from '@/components/common/Button';
import Image from '@/components/common/Image';
import { Loading } from '@/components/common/Loading';
import { TagsViewer } from '@/components/Tagging';
import { useAuth } from '@/hooks/useAuth';
import { HttpError } from '@/lib/types/misc';
import env from '@/lib/env';
import {
    BookmarkMinus,
    BookmarkPlus,
    Coins,
    ImagePlus,
    Loader2,
    Pencil,
    Send,
    Trash2,
} from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useNavigate, useParams } from 'react-router';
import { PublicListing } from '@/lib/types/Listing';
import { twMerge } from 'tailwind-merge';
import { useState } from 'react';
import NewOfferDialogue from '@/components/offers/NewOfferDialogue';

type PublicListingPictures = {
    picture: Blob;
    position: number;
}[];

function Pictures({
    listingId,
    isAuthor,
}: {
    listingId: string;
    isAuthor: boolean;
}) {
    const navigate = useNavigate();

    const { status, error, data } = useQuery<PublicListingPictures>({
        queryKey: ['listings', listingId, 'pictures'],
        queryFn: async () => {
            const res = await fetch(
                env.VITE_API_URL + '/listing-pictures/listing/' + listingId
            );

            if (!res.ok) throw new HttpError(res.statusText, res.status);

            return ((await res.json()) as PublicListingPictures).sort(
                (a, b) => a.position - b.position
            );
        },
        retry: false,
    });

    if (status === 'loading' || status == 'idle') return <Loading />;

    if (status === 'error')
        return (
            <div className="flex flex-grow items-center justify-center">
                <h1 className="text-secondary-1 text-3xl font-bold">
                    {error instanceof HttpError
                        ? error.code
                        : 'An error occurred'}
                </h1>
            </div>
        );

    return (
        <div className="flex flex-col gap-2">
            {isAuthor && (
                <Button
                    variant="secondary"
                    onClick={() =>
                        navigate('/listings/' + listingId + '/edit-pictures')
                    }
                    className="ml-auto flex items-center justify-center gap-2 px-4 py-[0.4rem]"
                >
                    <span className="leading-none">Edit Pictures</span>
                    <ImagePlus aria-label="Edit pictures icon" size="16" />
                </Button>
            )}

            <button
                className="text-secondary-1 relative flex aspect-[16/9] w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-[#999]"
                onClick={() => navigate(`/listings/${listingId}/pictures`)}
            >
                {data.length == 0 ? (
                    <span className="text-center">
                        No pictures :(
                        {isAuthor && (
                            <>
                                <br />
                                Click here to add some!
                            </>
                        )}
                    </span>
                ) : (
                    <>
                        <div
                            className="absolute inset-0 bg-cover bg-center"
                            style={{
                                backgroundImage: `url('data:image/png;base64,${data[0].picture}')`,
                                filter: 'blur(20px)',
                                transform: 'scale(1.1)',
                            }}
                        />
                        <img
                            src={`data:image/png;base64,${data[0].picture}`}
                            className="relative h-full w-full rounded-lg object-contain"
                            alt="Main image"
                        />
                    </>
                )}
            </button>

            <div className="flex flex-row gap-2 overflow-x-auto overflow-y-hidden">
                {data.map((p, i) => (
                    <button
                        key={i}
                        className="text-secondary-1 relative mb-1 flex aspect-[16/9] h-16 cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-[#999]"
                        onClick={() =>
                            navigate(`/listings/${listingId}/pictures`)
                        }
                    >
                        <div
                            className="absolute inset-0 bg-cover bg-center"
                            style={{
                                backgroundImage: `url('data:image/png;base64,${p.picture}')`,
                                filter: 'blur(10px)',
                                transform: 'scale(1.1)',
                            }}
                        />
                        <img
                            src={`data:image/png;base64,${p.picture}`}
                            className="relative h-full w-full rounded-lg object-contain"
                            alt={i + ' image'}
                        />
                    </button>
                ))}
            </div>
        </div>
    );
}

const WatchToggle: React.FC<{ listingId: string }> = ({ listingId }) => {
    const { isLoggedIn, token } = useAuth();
    const client = useQueryClient();

    // Fetch to see if the current user watches the listing
    const isWatched = useQuery<boolean, HttpError>({
        queryKey: ['listings', listingId, 'watched'],
        queryFn: async () => {
            if (!isLoggedIn()) return false;
            const res = await fetch(
                `${env.VITE_API_URL}/watchlist/${listingId}`,
                {
                    headers: {
                        Authorization: 'Bearer ' + token,
                    },
                }
            );
            return res.ok;
        },
    });

    const toggleWatch = useMutation({
        mutationFn: async () => {
            if (!isLoggedIn()) return;
            await fetch(`${env.VITE_API_URL}/watchlist/${listingId}`, {
                method: 'PUT',
                headers: {
                    Authorization: 'Bearer ' + token,
                },
            });
        },
        onSuccess: () => {
            client.invalidateQueries('watchlist');
            client.invalidateQueries({
                queryKey: ['listings', listingId, 'watched'],
            });
        },
    });

    if (isWatched.status === 'loading') return <Loading />;
    if (isWatched.status === 'error') return <></>;

    const text = isWatched.data ? 'Unwatch' : 'Watch';
    const icon = isWatched.data ? (
        <BookmarkMinus aria-label="Unwatch icon" size="16" className="mr-2" />
    ) : (
        <BookmarkPlus aria-label="Watch icon" size="16" className="mr-2" />
    );

    return (
        <Button
            onClick={() => toggleWatch.mutate()}
            variant="tertiary"
            className="flex min-w-fit flex-grow basis-0 items-center justify-center px-4"
        >
            {icon}
            {text}
        </Button>
    );
};

export function Listing() {
    const navigate = useNavigate();
    const params = useParams<{
        listingId: string;
    }>();
    const [isOfferWOpen, setOfferWOpen] = useState(false);
    const listingId = params.listingId as string;

    const { isLoggedIn, token, user } = useAuth();

    const queryClient = useQueryClient();

    const deleteMutation = useMutation({
        mutationFn: async () => {
            const res = await fetch(
                env.VITE_API_URL + '/listings/' + listingId,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: 'Bearer ' + token,
                    },
                }
            );

            if (!res.ok) throw new HttpError(res.statusText, res.status);
        },
        onSuccess: () => {
            queryClient.invalidateQueries('watchlist');
            queryClient.invalidateQueries('search');
            queryClient.invalidateQueries('listings');
            navigate('/');
        },
    });

    const { status, error, data } = useQuery<PublicListing>({
        queryKey: ['listings', listingId],
        queryFn: async () => {
            const res = await fetch(
                env.VITE_API_URL + '/listings/' + listingId,
                {
                    headers: {
                        ...(isLoggedIn()
                            ? { Authorization: 'Bearer ' + token }
                            : {}),
                    },
                }
            );

            if (!res.ok) throw new HttpError(res.statusText, res.status);
            return (await res.json()) as PublicListing;
        },
        retry: false,
    });

    if (status == 'loading' || status == 'idle') {
        return <Loading />;
    }

    if (status == 'error') {
        return (
            <div className="flex flex-grow items-center justify-center">
                <h1 className="text-secondary-1 text-3xl font-bold">
                    {error instanceof HttpError
                        ? error.code
                        : 'An error occurred'}
                </h1>
            </div>
        );
    }

    const isAuthor = user != undefined && user.id == data.authorId;

    return (
        <>
            {
                <NewOfferDialogue
                    listingID={listingId}
                    listingName={data.title}
                    askingPrice={data.askingPrice}
                    isOpen={isOfferWOpen}
                    onClose={() => setOfferWOpen(false)}
                />
            }

            <div className="flex flex-row flex-wrap gap-8">
                <div className="flex min-w-[400px] flex-grow basis-0 flex-col gap-2">
                    <Pictures listingId={listingId} isAuthor={isAuthor} />
                    {/*<div className="hidden flex-col gap-2 sm:flex">
                    <h2 className="text-secondary-1 text-lg font-bold">
                        Similar Items
                    </h2>
                    <div className="flex w-full flex-row gap-2">
                        {new Array(3).fill(0).map((_, i) => (
                            <div key={i} className="flex flex-grow flex-col">
                                <div className="mb-1 flex h-20 w-full items-center justify-center bg-[#999]">
                                    <h1 className="text-[#fff]">P</h1>
                                </div>
                                <h3 className="text-secondary-1 text-sm font-semibold">
                                    Placeholder Title
                                </h3>
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-row items-center gap-2">
                        <h3 className="text-secondary-1 text-sm">View more</h3>
                        <ExternalLink size="16" className="text-secondary-1" />
                    </div>
                </div>*/}
                </div>
                <div className="flex w-full min-w-[400px] flex-grow basis-30 flex-col gap-4">
                    <div className="flex flex-col">
                        <div className="justify-bewteen mb-1 flex flex-row items-center gap-2">
                            <h1 className="text-secondary-1 mr-auto text-xl font-bold">
                                {data.title}
                            </h1>
                            {isAuthor && (
                                <div className="flex flex-row justify-end gap-1">
                                    <Button
                                        variant="secondary"
                                        onClick={() =>
                                            navigate(
                                                '/listings/' +
                                                    listingId +
                                                    '/edit'
                                            )
                                        }
                                        className="flex items-center justify-center gap-2 px-4 py-[0.4rem]"
                                    >
                                        <span className="leading-none">
                                            Edit Details
                                        </span>
                                        <Pencil
                                            aria-label="Edit details icon"
                                            size="16"
                                        />
                                    </Button>
                                    <Button
                                        variant="danger"
                                        onClick={() => deleteMutation.mutate()}
                                        className="flex h-full items-center justify-center gap-2 p-[0.4rem]"
                                    >
                                        {deleteMutation.status == 'loading' ? (
                                            <Loader2
                                                size="16"
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <Trash2
                                                aria-label="Delete listing"
                                                size="16"
                                            />
                                        )}
                                    </Button>
                                </div>
                            )}
                        </div>

                        <TagsViewer tags={data.tags} />
                    </div>
                    <div className="h-px bg-[#00000011]" />
                    <div
                        className={twMerge(
                            'flex flex-row items-center gap-2',
                            data.authorId && 'cursor-pointer'
                        )}
                        onClick={() => {
                            if (data.authorId)
                                navigate('/profile/' + data.authorId);
                        }}
                    >
                        <Image
                            src={'data:image/png;base64,' + data.authorAvatar}
                            fallback={
                                <div className="bg-primary-1 text-primary-4 flex h-10 w-10 items-center justify-center rounded-full">
                                    {isLoggedIn() && data.authorName!.length > 0
                                        ? data.authorName![0].toUpperCase()
                                        : '?'}
                                </div>
                            }
                            className="h-10 w-10 cursor-pointer rounded-full"
                            onClick={() =>
                                navigate(`/profile/${data!.authorId}`)
                            }
                            alt="Author's profile picture"
                        />
                        <div className="flex flex-col">
                            <span className="text-secondary-1 text-sm font-semibold">
                                {data.authorName || 'Anonymous'}
                            </span>
                            <span className="text-secondary-2 text-xs">
                                {data.authorRating && data.authorRating != -1
                                    ? `${((data.authorRating / 5) * 100).toFixed()}% positive reviews`
                                    : 'No rating yet'}
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-col">
                        <h2 className="text-secondary-3">Asking price</h2>
                        <span className="text-secondary-1 text-4xl font-bold">
                            £{data.askingPrice}
                        </span>
                    </div>
                    <div className="flex w-full flex-col">
                        <h2 className="text-secondary-1 text-lg font-bold">
                            Description
                        </h2>
                        <p className="text-secondary-2 w-full flex-grow text-wrap break-words">
                            {data.description}
                        </p>
                    </div>
                    <div className="flex flex-col">
                        <h2 className="text-secondary-1 text-lg font-bold">
                            Specifics
                        </h2>
                        <div className="flex flex-row flex-wrap gap-x-2 gap-y-1">
                            {data.specifics.map((specific, i) => (
                                <div
                                    className="flex min-w-[250px] flex-grow basis-0 flex-row justify-between gap-1"
                                    key={i}
                                >
                                    <span className="text-secondary-3 text-sm font-light">
                                        {specific.name}
                                    </span>
                                    <span className="text-secondary-1 text-sm">
                                        {specific.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                    {isLoggedIn() && !isAuthor && (
                        <div className="flex flex-row flex-wrap gap-2">
                            <Button
                                variant="primary"
                                className="flex min-w-fit flex-grow basis-0 items-center justify-center px-4"
                                onClick={() =>
                                    navigate('/messages/' + data!.authorId)
                                }
                            >
                                <Send
                                    aria-label="Message label"
                                    size="16"
                                    className="mr-2"
                                />
                                Message
                            </Button>
                            <Button
                                variant="secondary"
                                className="flex min-w-fit flex-grow basis-0 items-center justify-center px-4"
                                onClick={() => setOfferWOpen(true)}
                            >
                                <Coins
                                    aria-label="Send offer icon"
                                    size="16"
                                    className="mr-2"
                                />
                                Send Offer
                            </Button>
                            <WatchToggle listingId={listingId} />
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
