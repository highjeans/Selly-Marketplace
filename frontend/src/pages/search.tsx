import { Paged } from '@/lib/paged';
import Input from '@/components/common/Input';
import {
    Baseline,
    Loader2,
    Package,
    SearchIcon,
    Tags,
    Text,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient, UseQueryResult } from 'react-query';
import { z } from 'zod';
import { ZPublicListing } from './listings/listing';
import env from '@/lib/env';
import { TagsViewer } from '@/components/Tagging';
import { useParams } from 'react-router';
import Button from '@/components/common/Button';
import { useNavigate } from 'react-router';
import { Select, SelectItem } from '@/components/common/Select';
import { useAuth } from '@/hooks/useAuth';
import Image from '@/components/common/Image';

enum SearchType {
    Title = 'title',
    Description = 'description',
    Tag = 'tag',
}

const _ZSearchResults = Paged(ZPublicListing);
type SearchResults = z.infer<typeof _ZSearchResults>;

type DisplayListingProps = {
    listing: z.infer<typeof ZPublicListing>;
    searchType: SearchType;
    searchFor: string;
};
const DisplayListing: React.FC<DisplayListingProps> = ({
    listing,
    searchFor,
    searchType,
}) => {
    const safe = searchFor.replace(/[#-.]|[[-^]|[?|{}]/g, '\\$&');
    const regex = new RegExp(`(${safe})`, 'gi');

    const highlight = (str: string) =>
        str.split(regex).map((s, i) =>
            s.toLowerCase() == searchFor.toLowerCase() ? (
                <strong className="underline" key={i}>
                    {s}
                </strong>
            ) : (
                <span key={i}>{s}</span>
            )
        );

    const title =
        searchType === SearchType.Title
            ? highlight(listing.title)
            : listing.title;
    const description =
        searchType === SearchType.Description
            ? highlight(listing.description)
            : listing.description;
    const tagfn =
        searchType === SearchType.Tag
            ? (name: string) => name.indexOf(searchFor) != -1
            : undefined;

    const nav = useNavigate();

    const [thumbnail, setThumbnail] = useState<string | null>(null);

    useEffect(() => {
        const fetchThumbnail = async () => {
            const url = `${env.VITE_API_URL}/listing-pictures/listing/${listing.publicId}`;
            const res = await fetch(url);

            if (res.ok) {
                const json = (await res.json()) as {
                    id: string;
                    picture: string;
                    position: number;
                }[];
                if (json.length > 0) {
                    const first = json.sort(
                        (a, b) => a.position - b.position
                    )[0];
                    setThumbnail(first.picture);
                }
            }
        };
        fetchThumbnail();
    }, []);

    return (
        <div
            className="flex cursor-pointer flex-row items-center gap-4"
            onClick={() => nav(`/listings/${listing.publicId}`)}
        >
            <div className="relative flex aspect-[16/9] h-30 overflow-hidden bg-[#999]">
                {thumbnail ? (
                    <>
                        <div
                            className="absolute inset-0 bg-cover bg-center"
                            style={{
                                backgroundImage: `url('data:image/png;base64,${thumbnail}')`,
                                filter: 'blur(20px)',
                                transform: 'scale(1.1)',
                            }}
                        />
                        <img
                            src={'data:image/png;base64,' + thumbnail}
                            className="relative h-full w-full rounded-lg object-contain"
                        />
                    </>
                ) : (
                    <div className="row-span-3 flex h-30 w-full items-center justify-center">
                        No image :(
                    </div>
                )}
            </div>
            <div className="flex min-h-30 flex-grow flex-row flex-wrap items-center gap-1">
                <div className="flex h-30 w-[300px] flex-col justify-center">
                    <p className="text-lg">{title}</p>
                    <TagsViewer tags={listing.tags} highlight={tagfn} />
                    <div className="text-secondary-1 mt-2 flex flex-row items-center gap-1">
                        <p>Listed by</p>
                        <Image
                            src={
                                env.VITE_API_URL +
                                '/profiles/avatars/' +
                                listing.authorId
                            }
                            className="h-5 w-5 rounded-full"
                            fallback={
                                <div className="bg-primary-1 text-primary-4 flex h-5 w-5 items-center justify-center rounded-full text-xs">
                                    {listing.authorName &&
                                    listing.authorName.length > 0
                                        ? listing.authorName[0].toUpperCase()
                                        : 'A'}
                                </div>
                            }
                        />
                        <p>{listing.authorName || 'Anonymous'}</p>
                    </div>
                    <p className="text-secondary-2 text-sm italic">
                        99% positive reviews
                    </p>
                </div>
                <div className="flex w-[250px] flex-col">
                    <p className="text-3xl font-bold">
                        £{listing.askingPrice.toFixed(2)}
                    </p>
                    <p className="text-secondary-2 text-sm italic">
                        {description}
                    </p>
                </div>
            </div>
        </div>
    );
};

const STIcon: React.FC<{ type: SearchType }> = ({ type }) => {
    switch (type) {
        case SearchType.Title:
            return <Baseline className="text-secondary-2" />;
        case SearchType.Description:
            return <Text className="text-secondary-2" />;
        case SearchType.Tag:
            return <Tags className="text-secondary-2" />;
    }
};

type SearchParams = {
    stype: SearchType;
    sfor: string;
};
const Search: React.FC = () => {
    const { isLoggedIn, token } = useAuth();
    const navigate = useNavigate();
    const params = useParams<SearchParams>();
    const defaultType =
        params.stype != undefined ? params.stype : SearchType.Title;
    const defaultFor = params.sfor != undefined ? params.sfor : '';

    const [searchType, setSearchType] = useState<SearchType>(defaultType);
    const [searchFor, setSearchFor] = useState<string>(defaultFor);

    const extension =
        searchFor.trim().length === 0 ? 'all' : `${searchType}/${searchFor}`;
    const queryData = {
        queryKey: ['search' + extension],
        queryFn: async () => {
            const url = `${env.VITE_API_URL}/search/` + extension;
            const res = await fetch(url, {
                headers: {
                    ...(isLoggedIn()
                        ? { Authorization: 'Bearer ' + token }
                        : {}),
                },
            });
            // TODO: Use listing's HttpError (but public)
            if (!res.ok) return Promise.reject('Failed to search!');
            return res.json();
        },
    };
    // Invalidate queries when search parameters are changed:
    const qClient = useQueryClient();
    useEffect(() => {
        if (searchFor.length > 0) qClient.fetchQuery(queryData);
    }, [searchType, searchFor]);

    const results = useQuery<SearchResults, string>(queryData);

    const DisplayResults: React.FC<UseQueryResult<SearchResults, string>> = (
        res
    ) => {
        // Handle errors and loading;
        if (res.status === 'error')
            return (
                <p>
                    {typeof res.error == 'string'
                        ? res.error
                        : 'An error occurred!'}
                </p>
            );
        // TODO: refactor this so it is shared with listing
        if (res.status === 'loading') {
            return (
                <div className="flex flex-grow items-center justify-center">
                    <Loader2
                        size="32"
                        className="text-primary-1 animate-spin"
                    />
                </div>
            );
        }

        const disp = (l: z.infer<typeof ZPublicListing>, i: number) => (
            <DisplayListing
                key={i}
                listing={l}
                searchFor={searchFor}
                searchType={searchType}
            />
        );

        // Undefined or empty content
        if (res.data == undefined || res.data.content.length == 0)
            return (
                <div className="h-full flex-grow text-center">
                    <h1 className="text-secondary-1 m-auto w-fit text-2xl">
                        No listings found :(
                    </h1>
                </div>
            );

        return (
            <div className="text-secondary-1 h-full">
                {res.data?.content.map((item, index) => (
                    <div
                        key={index}
                        className="mb-2 border-b border-[#00000011] pb-2 last:mb-0 last:border-b-0 last:pb-0"
                    >
                        {disp(item, index)}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="flex flex-grow flex-col gap-8">
            {isLoggedIn() && (
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-secondary-1 text-xl leading-6 font-semibold">
                            Welcome back!
                        </h1>
                        <h2 className="text-secondary-2 text-sm">
                            Find what you're looking for today.
                        </h2>
                    </div>
                    <Button
                        className="flex flex-row items-center gap-2"
                        onClick={() => navigate('/new-listing')}
                    >
                        <Package size={20} />
                        New Listing
                    </Button>
                </div>
            )}
            <div className="text-secondary-1 mb-2 flex items-center gap-2">
                <div className="relative h-fit w-full">
                    <SearchIcon
                        size={16}
                        className="text-secondary-2 absolute top-1/2 left-3 -translate-y-1/2"
                    />
                    <Input
                        value={searchFor}
                        className="w-full pl-8"
                        onChange={(e) => setSearchFor(e.currentTarget.value)}
                    />
                </div>
                <Select
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        setSearchType(e.currentTarget.value as SearchType)
                    }
                >
                    <SelectItem value={SearchType.Title}>
                        <div className="flex flex-row items-center gap-1">
                            <span>Title</span>
                        </div>
                    </SelectItem>
                    <SelectItem value={SearchType.Description}>
                        Description
                    </SelectItem>
                    <SelectItem value={SearchType.Tag}>Tag</SelectItem>
                </Select>

                <STIcon type={searchType} />
            </div>
            <DisplayResults {...results} />
        </div>
    );
};

export default Search;
