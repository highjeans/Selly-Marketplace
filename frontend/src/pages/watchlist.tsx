import { Loading } from '@/components/common/Loading';
import MiniListing from '@/components/common/MiniListing';
import { useAuth } from '@/hooks/useAuth';
import env from '@/lib/env';
import { HttpError, SearchResults } from '@/lib/types/misc';
import { useInfiniteQuery } from 'react-query';
import { useBottomScrollListener } from 'react-bottom-scroll-listener';
import { Link } from 'react-router';

const Watchlist: React.FC = () => {
    const { token } = useAuth();

    const query = useInfiniteQuery<SearchResults, HttpError>({
        queryKey: ['watchlist'],
        queryFn: async ({ pageParam = 0 }) => {
            // const url = `${env.VITE_API_URL}/watchlist`;
            const res = await fetch(
                `${env.VITE_API_URL}/watchlist?page=${pageParam}`,
                {
                    headers: {
                        Authorization: 'Bearer ' + token,
                    },
                }
            );

            if (!res.ok) {
                const ejson = await res.json();
                throw new HttpError(ejson.error, res.status);
            }

            return res.json();
        },
        getNextPageParam: (x) => (x.last ? undefined : x.number + 1),
    });

    useBottomScrollListener(() => {
        const busy =
            query.isFetching ||
            query.isRefetching ||
            query.isFetchingNextPage ||
            !query.isSuccess ||
            !query.hasNextPage;
        if (busy) return;

        query.fetchNextPage();
    });

    if (query.status === 'error')
        return (
            <p>
                Uh oh! {query.error.name}: {query.error.message} (
                {query.error.code})
            </p>
        );

    if (query.status === 'loading') {
        return <Loading />;
    }

    // Undefined or empty content
    if (query.data == undefined)
        return (
            <div className="h-full flex-grow text-center">
                <h1 className="text-secondary-1 m-auto w-fit text-2xl">
                    Failed to fetch your watchlist.
                </h1>
            </div>
        );

    const allListings = query.data.pages
        .map((p) => p.content)
        .reduce((l, r) => l.concat(r))
        .map((l, i) => <MiniListing key={i} type="watchlist" listing={l} />);

    if (allListings.length == 0)
        return (
            <p className="text-secondary-3 text-center sm:text-lg">
                Welcome to your "watchlist"!
                <br />
                There's nothing here right now but if you're interested in a
                listing, you can hit the "Watch" button to save it here...
                <br />
                <Link to="/search" className="hover:underline">
                    Let's go checkout what's on offer!
                </Link>
            </p>
        );
    return <div className="*:mb-2 *:last:mb-0">{allListings}</div>;
};

export default Watchlist;
