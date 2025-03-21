import React, { useEffect, useState } from 'react';
import ReviewItem, { ReviewItemType } from '../ReviewItem/ReviewItem';
import env from '@/lib/env';

interface ReviewListProps {
    reviewee: string;
}

const ReviewList: React.FC<ReviewListProps> = ({ reviewee }) => {
    const [reviews, setReviews] = useState<ReviewItemType[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const response = await fetch(
                    `${env.VITE_API_URL}/reviews/reviewee/${reviewee}`
                );
                if (!response.ok) {
                    throw new Error(
                        `Failed to fetch reviews. Status: ${response.status}`
                    );
                }
                const data: ReviewItemType[] = await response.json();
                setReviews(data);
            } catch (err) {
                console.error('Error fetching reviews:', err);
                setError('Failed to load reviews.');
            }
        };
        fetchReviews();
    }, [reviewee]);

    const handleDelete = async (reviewId: string) => {
        try {
            const response = await fetch(
                `${env.VITE_API_URL}/reviews/${reviewId}`,
                { method: 'DELETE' }
            );
            if (!response.ok) {
                throw new Error(
                    `Failed to delete review. Status: ${response.status}`
                );
            }

            setReviews((prevReviews) =>
                prevReviews.filter((review) => review.reviewId !== reviewId)
            );
        } catch (err) {
            console.error('Error deleting review:', err);
            setError('Failed to delete review.');
        }
    };

    if (error || reviews.length === 0) {
        return <p>No reviews for {reviewee} yet.</p>;
    }

    return (
        <div>
            {reviews
                .slice()
                .reverse()
                .map((review) => (
                    <ReviewItem
                        key={review.reviewId}
                        review={review}
                        onDelete={handleDelete}
                    />
                ))}
        </div>
    );
};

export default ReviewList;
