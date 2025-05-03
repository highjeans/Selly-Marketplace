import { useAuth } from '@/hooks/useAuth';
import React from 'react';
import OfferList from './OfferList';
import { capitalize } from '@/lib/util';

const QueryOffers: React.FC<{
    title: string | React.ReactNode;
    queryKey: string[];
}> = ({ queryKey, title }) => {
    const { token } = useAuth();
    const lists = ['pending', 'accepted', 'declined'].map((route, i) => {
        return (
            <OfferList
                token={token}
                queryKey={[...queryKey, route]}
                key={i}
                showCount
                cprops={{
                    title: `${capitalize(route)} offers`,
                    // only collapse for non pending routes
                    collapsed: route !== 'pending',
                }}
            />
        );
    });

    return (
        <div>
            {typeof title === 'string' ? (
                <p className="text-secondary-1 text-3xl font-black">{title}</p>
            ) : (
                title
            )}
            <div className="flex flex-col gap-1">{lists}</div>
        </div>
    );
};

export default QueryOffers;
