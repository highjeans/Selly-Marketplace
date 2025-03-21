import React from 'react';
import styles from './ReviewItem.module.css';
import { z } from 'zod';
import { AiFillDelete } from 'react-icons/ai';

export const ZReviewItemType = z.object({
    reviewId: z.string(),
    reviewer: z.string(),
    reviewee: z.string(),
    starRating: z.number().int().min(1).max(5),
    reviewText: z.string(),
});

export type ReviewItemType = z.infer<typeof ZReviewItemType>;

interface ReviewItemProps {
    review: ReviewItemType;
    onDelete: (reviewId: string) => void;
}

const ReviewItem: React.FC<ReviewItemProps> = ({ review, onDelete }) => {
    const handleDelete = () => {
        onDelete(review.reviewId);
    };

    return (
        <form className="reviewItemForm">
            <div className={styles.reviewContainer}>
                <div className={styles.reviewHeaderIcons}>
                    <p className={styles.reviewHeader}>{review.reviewer}</p>
                    <span className={styles.icon} onClick={handleDelete}>
                        <AiFillDelete />
                    </span>
                </div>
                <p className={styles.reviewText}>
                    Rating: {review.starRating} / 5
                </p>
                <p className={styles.reviewText}>{review.reviewText}</p>
            </div>
        </form>
    );
};

export default ReviewItem;
