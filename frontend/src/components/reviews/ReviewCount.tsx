import React, { useState, useEffect } from 'react';
import env from '@/lib/env';

interface ReviewCountprops {
    reviewee: string;
}

const ReviewCount: React.FC<ReviewCountprops> = ({ reviewee }) => {
    const [reviewCount, setReviewCount] = useState<number>(0);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        console.log("ReviewCount component received reviewee:", reviewee);

        if (!reviewee) {
            console.warn("Reviewee is undefined. Aborting fetch.");
            return;
        }

        const fetchCount = async () => {
            try {
                const response = await fetch(
                    `${env.VITE_API_URL}/reviews/count/${reviewee}`
                );
                if (!response.ok) {
                    throw new Error(
                        `Failed to fetch review count. Status: ${response.status}`
                    );
                }
                const data = await response.json();
                setReviewCount(data.count);
            } catch (err) {
                console.error('Error fetching review count:', err);
                setError('Failed to load review count.');
            }
        };

        fetchCount();
    }, [reviewee]);

    if (error) {
        return <div>{error}</div>;
    }

    return <div>Review Count: {reviewCount}</div>;
};

export default ReviewCount;
