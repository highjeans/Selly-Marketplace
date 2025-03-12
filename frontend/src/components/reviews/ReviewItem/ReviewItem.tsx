import React from 'react';
import styles from './ReviewItem.module.css';

export interface ReviewItemType {
    reviewId: string;
    reviewer: string;
    reviewee: string;
    starRating: number;
    reviewText: string;

}

interface ReviewItemProps {
    review: ReviewItemType;
}

const ReviewItem: React.FC<ReviewItemProps> = ({ review }) => {
    return (
        <div className={styles.reviewContainer}>
            <p className={styles.reviewHeader}>{review.reviewer}</p>
            <p className={styles.reviewText}>
                Rating: {review.starRating} / 5
            </p>
            <p className={styles.reviewText}>
                 {review.reviewText}
            </p>
        </div>
    );
};

export default ReviewItem;