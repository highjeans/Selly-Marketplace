import { Paged } from '@/lib/paged';
import Input from '@/components/common/Input';
import {
    Baseline,
    Coins,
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
import { useAuth } from '@/hooks/useAuth';
import { Select } from '@headlessui/react';
import { TagsViewer } from '@/components/Tagging';
import { useParams } from 'react-router';
import Button from '@/components/common/Button';
import { useNavigate } from 'react-router';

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
            className="grid cursor-pointer grid-cols-[max-content_max-content_auto] grid-rows-3 items-center gap-2 border p-1"
            onClick={() => nav(`/listings/${listing.publicId}`)}
        >
            {thumbnail ? (
                <img
                    src={'data:image/png;base64,' + thumbnail}
                    width="120"
                    height="120"
                    className="row-span-3 rounded-lg"
                />
            ) : (
                <div className="row-span-3 flex h-30 w-30 items-center justify-center rounded-lg bg-[#999]">
                    No thumbnail
                </div>
            )}
            <p className="col-span-2 text-lg">{title}</p>
            <div className="flex items-center">
                <div className="bg-primary-1 text-primary-4 flex h-7 w-7 items-center justify-center rounded-full">
                    f
                </div>
                <p className="mx-3 text-lg">{listing.authorName}</p>
                <em className="text-sm">93% positive</em>
            </div>
            <p>{description}</p>
            <div className="flex items-center">
                <p className="text-2xl">£{listing.askingPrice.toFixed(2)}</p>
                <Coins className="mx-2" />
            </div>
            <TagsViewer tags={listing.tags} highlight={tagfn} />
        </div>
    );
};

const STIcon: React.FC<{ type: SearchType }> = ({ type }) => {
    switch (type) {
        case SearchType.Title:
            return <Baseline />;
        case SearchType.Description:
            return <Text />;
        case SearchType.Tag:
            return <Tags />;
    }
};
const STOption: React.FC<{ st: SearchType }> = ({ st }) => (
    <option value={st}>{st.charAt(0).toUpperCase() + st.slice(1)}</option>
);

type SearchParams = {
    stype: SearchType;
    sfor: string;
};
const Search: React.FC = () => {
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
            const url = `${env.VITE_API_URL}/listings/` + extension;
            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` },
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

    const { token } = useAuth();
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
                <div className="h-full text-center">
                    <h1 className="text-secondary-1 m-auto w-fit text-2xl">
                        No listings found :(
                    </h1>
                </div>
            );

        return (
            <div className="text-secondary-1 h-full border p-2">
                {res.data?.content.map(disp)}
            </div>
        );
    };

    return (
        <div className="flex flex-grow flex-col gap-4">
            <div className="ml-auto">
                <Button
                    className="flex flex-row items-center gap-2"
                    onClick={() => navigate('/new-listing')}
                >
                    <Package size={20} />
                    New Listing
                </Button>
            </div>
            <div className="text-secondary-1 mb-2 flex flex-grow items-center gap-1">
                <div className="relative w-full">
                    <SearchIcon
                        size={30}
                        className="text-secondary-2 absolute top-2 left-1"
                    />
                    <Input
                        value={searchFor}
                        className="pl-7"
                        onChange={(e) => setSearchFor(e.currentTarget.value)}
                    />
                </div>
                <Select
                    className="max-w-fit"
                    onChange={(e) =>
                        setSearchType(e.currentTarget.value as SearchType)
                    }
                    value={searchType}
                >
                    <STOption st={SearchType.Title} />
                    <STOption st={SearchType.Description} />
                    <STOption st={SearchType.Tag} />
                </Select>
                <STIcon type={searchType} />
            </div>
            <DisplayResults {...results} />
        </div>
    );
};

export default Search;
