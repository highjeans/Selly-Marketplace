//review list
import React, { useEffect, useState } from 'react';
import ReviewItem, { ReviewItemType } from '../ReviewItem/ReviewItem';

interface ReviewListProps {
    reviewee: string;
    reviews: ReviewItemType[];
}

const ReviewList: React.FC<ReviewListProps> = ({ reviewee }) => {
    const [reviews, setReviews] = useState<ReviewItemType[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const response = await fetch(
                    `http://localhost:8080/api/reviews/reviewee/${reviewee}`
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

    if (error || reviews.length === 0) {
        return <p>No reviews for {reviewee} yet.</p>;
    }

    return (
        <div>
            {reviews
                .slice()
                .reverse()
                .map((review) => (
                    <ReviewItem key={review.reviewId} review={review} />
                ))}
        </div>
    );
};

export default ReviewList;
