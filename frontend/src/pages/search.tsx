import { HttpError, SearchResults, SearchType } from '@/lib/types/misc';
import Input from '@/components/common/Input';
import { Baseline, Package, SearchIcon, Tags, Text } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
    useInfiniteQuery,
    UseInfiniteQueryOptions,
    UseInfiniteQueryResult,
} from 'react-query';
import env from '@/lib/env';
import { useParams } from 'react-router';
import Button from '@/components/common/Button';
import { useNavigate } from 'react-router';
import { Select, SelectItem } from '@/components/common/Select';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from 'use-debounce';
import { PublicListing } from '@/lib/types/Listing';
import { Loading } from '@/components/common/Loading';
import React from 'react';
import MiniListing from '@/components/common/MiniListing';
import 'react-bottom-scroll-listener';
import { useBottomScrollListener } from 'react-bottom-scroll-listener';
import Label from '@/components/common/Label';

const STIcon: React.FC<{ type: SearchType }> = ({ type }) => {
    const style = 'text-secondary-2 mt-5';
    switch (type) {
        case SearchType.Title:
            return (
                <Baseline className={style} aria-label="Searching by Title" />
            );
        case SearchType.Description:
            return (
                <Text className={style} aria-label="Searching by Description" />
            );
        case SearchType.Tag:
            return <Tags className={style} aria-label="Searching by Tag" />;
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

    // Provide defaults if there are no params
    const defaultType = (p: Partial<SearchParams>) =>
        p.stype != undefined ? p.stype : SearchType.Title;
    const defaultFor = (p: Partial<SearchParams>) =>
        p.sfor != undefined ? p.sfor : '';

    const [searchType, setSearchType] = useState<SearchType>(
        defaultType(params)
    );
    const [searchFor, setSearchFor] = useState<string>(defaultFor(params));

    // When path changes: update state to match
    useEffect(() => {
        setSearchType(defaultType(params));
        setSearchFor(defaultFor(params));
    }, [params]);

    const [searchForDB] = useDebounce(searchFor, 250);

    const extension =
        searchForDB.trim().length === 0
            ? 'all'
            : `${searchType}/${searchForDB || 'all'}`;
    const queryData: UseInfiniteQueryOptions<SearchResults, HttpError> = {
        queryKey: ['search' + extension],
        queryFn: async ({ pageParam = 0 }) => {
            const url = `${env.VITE_API_URL}/search/${extension}?page=${pageParam}`;
            const res = await fetch(url, {
                headers: {
                    ...(isLoggedIn()
                        ? { Authorization: 'Bearer ' + token }
                        : {}),
                },
            });
            if (!res.ok) {
                const ejson = await res.json();
                throw new HttpError(ejson.error, res.status);
            }

            return res.json();
        },
        getNextPageParam: (x) => (x.last ? undefined : x.number + 1),
    };

    const results = useInfiniteQuery<SearchResults, HttpError>(queryData);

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
                        <Package size={20} aria-label="New Listing" />
                        New Listing
                    </Button>
                </div>
            )}
            <div className="text-secondary-1 mb-2 flex items-center gap-2">
                <div className="relative h-fit w-full">
                    <Label>
                        <SearchIcon
                            size={16}
                            className="text-secondary-2 absolute bottom-2 left-3 -translate-y-1/2"
                            aria-label="Search box decoration"
                        />
                        Search:
                        <Input
                            value={searchFor}
                            className="w-full pl-8"
                            onChange={(e) =>
                                setSearchFor(e.currentTarget.value)
                            }
                        />
                    </Label>
                </div>
                <Label>
                    Search by:
                    <Select
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                            setSearchType(e.currentTarget.value as SearchType)
                        }
                    >
                        <SelectItem value={SearchType.Title}>Title</SelectItem>
                        <SelectItem value={SearchType.Description}>
                            Description
                        </SelectItem>
                        <SelectItem value={SearchType.Tag}>Tag</SelectItem>
                    </Select>
                </Label>
                <STIcon type={searchType} />
            </div>
            <DisplayResults stype={searchType} sfor={searchFor} {...results} />
        </div>
    );
};

const DisplayResults: React.FC<
    SearchParams & UseInfiniteQueryResult<SearchResults, HttpError>
> = (res) => {
    useBottomScrollListener(() => {
        const busy =
            res.isFetching ||
            res.isRefetching ||
            res.isFetchingNextPage ||
            !res.isSuccess ||
            !res.hasNextPage;
        if (busy) return;

        res.fetchNextPage();
    });

    // Handle errors and loading;
    if (res.status === 'error')
        return (
            <p>
                Uh oh! {res.error.name}: {res.error.message} ({res.error.code})
            </p>
        );

    if (res.status === 'loading') {
        return <Loading />;
    }

    const disp = (l: PublicListing, i: number) => (
        <MiniListing
            key={i}
            type="search"
            searchFor={res.sfor}
            searchType={res.stype}
            listing={l}
        />
    );

    // Undefined or empty content
    if (res.data == undefined)
        return (
            <div className="h-full flex-grow text-center">
                <h1 className="text-secondary-1 m-auto w-fit text-2xl">
                    Failed to fetch listings.
                </h1>
            </div>
        );

    const all = res.data.pages
        .map((p) => p.content)
        .reduce((p, q) => p.concat(q));
    return (
        <div className="text-secondary-1 h-full *:mb-2 *:last:mb-0">
            {all.map(disp)}
        </div>
    );
};

export default Search;
