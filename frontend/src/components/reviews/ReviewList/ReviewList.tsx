import React, { useEffect, useState, useRef } from 'react';
import ReviewItem, { ReviewItemType } from '../ReviewItem/ReviewItem';
import env from '@/lib/env';
import { useAuth } from '@/hooks/useAuth.ts';

interface ReviewListProps {
    reviewee: string;
    displayName: string;
}

const ReviewList: React.FC<ReviewListProps> = ({ reviewee, displayName }) => {
    const { token } = useAuth();
    const [reviews, setReviews] = useState<ReviewItemType[]>([]);
    const [error, setError] = useState<string | null>(null);
    const reviewRefs = useRef<(HTMLDivElement | null)[]>([]);
    const [showEmptyMessage, setShowEmptyMessage] = useState(false);

    useEffect(() => {
        const delay = setTimeout(() => {
            setShowEmptyMessage(true);
        }, 1500);

        return () => clearTimeout(delay);
    }, []);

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
                {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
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

    const handleEdit = async (
        reviewId: string,
        newText: string,
        newRating: number
    ) => {
        try {
            const response = await fetch(
                `${env.VITE_API_URL}/reviews/${reviewId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        reviewText: newText,
                        starRating: newRating,
                    }),
                }
            );
            if (!response.ok) {
                throw new Error(
                    `Failed to update review. Status: ${response.status}`
                );
            }
            setReviews((prevReviews) =>
                prevReviews.map((review) =>
                    review.reviewId === reviewId
                        ? {
                              ...review,
                              reviewText: newText,
                              starRating: newRating,
                          }
                        : review
                )
            );
        } catch (err) {
            console.error('Error updating review:', err);
            setError('Failed to update review.');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        const currentIndex = reviewRefs.current.findIndex(
            (ref) => ref === document.activeElement
        );

        if (e.key === 'ArrowDown') {
            const nextIndex =
                currentIndex + 1 < reviews.length ? currentIndex + 1 : 0;
            reviewRefs.current[nextIndex]?.focus();
        } else if (e.key === 'ArrowUp') {
            const prevIndex =
                currentIndex - 1 >= 0 ? currentIndex - 1 : reviews.length - 1;
            reviewRefs.current[prevIndex]?.focus();
        }
    };

    if (error || (reviews.length === 0 && showEmptyMessage)) {
        return (
            <p className="text-secondary-1">
                No reviews for {displayName} yet.
            </p>
        );
    }

    return (
        <div
            className="max-h-[700px] overflow-y-auto pr-[10px]"
            onKeyDown={handleKeyDown}
            tabIndex={0}
        >
            {reviews
                .slice()
                .reverse()
                .map((review, index) => (
                    <div
                        key={review.reviewId}
                        ref={(el) => (reviewRefs.current[index] = el)}
                        tabIndex={-1}
                    >
                        <ReviewItem
                            review={review}
                            onDelete={handleDelete}
                            onEdit={handleEdit}
                        />
                    </div>
                ))}
        </div>
    );
};

export default ReviewList;
