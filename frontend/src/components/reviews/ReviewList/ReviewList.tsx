import React from 'react';
import ReviewItem, { ReviewItemType } from '../ReviewItem/ReviewItem';

interface ReviewListProps {
    reviews: ReviewItemType[];
    reviewee: string;
}

const ReviewList: React.FC<ReviewListProps> = ({ reviews, reviewee }) => {
    const filteredReviews = reviews.filter((review) => review.reviewee === reviewee);

    if (filteredReviews.length === 0) {
        return <p>No reviews for {reviewee} yet.</p>;
    }

    return (
        <div>
            {filteredReviews.reverse().map((review) => (
                <ReviewItem key={review.reviewId} review={review} />
            ))}
        </div>
    );
};

export default ReviewList;