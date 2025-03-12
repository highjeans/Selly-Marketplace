import { Paged } from '@/lib/paged';
import Input from '@/components/common/Input';
import { Baseline, Loader2, Tags, Text } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient, UseQueryResult } from 'react-query';
import { z } from 'zod';
import { ZPublicListing } from './listings/listing';
import env from '@/lib/env';
import { useAuth } from '@/hooks/useAuth';
import { Select } from '@headlessui/react';
import { TagsViewer } from '@/components/Tagging';
import { useParams } from 'react-router';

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

    return (
        <div className="border p-1">
            <p className="text-lg">{title}</p>
            <p className="text-xl">£{listing.askingPrice.toFixed(2)}</p>
            <p>{description}</p>
            <p>{listing.authorName}</p>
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
    const params = useParams<SearchParams>();
    const defaultType =
        params.stype != undefined ? params.stype : SearchType.Title;
    const defaultFor = params.sfor != undefined ? params.sfor : '';

    const [searchType, setSearchType] = useState<SearchType>(defaultType);
    const [searchFor, setSearchFor] = useState<string>(defaultFor);

    const queryData = {
        queryKey: ['search'],
        queryFn: async () => {
            if (searchFor.trim().length === 0) return;
            const url = `${env.VITE_API_URL}/listings/${searchType}/${searchFor}`;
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
        return res.data?.content.map((l, i) => (
            <DisplayListing
                key={i}
                listing={l}
                searchFor={searchFor}
                searchType={searchType}
            />
        ));
    };

    return (
        <>
            <div className="flex">
                <Input
                    value={searchFor}
                    onChange={(e) => setSearchFor(e.currentTarget.value)}
                />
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
        </>
    );
};

export default Search;
