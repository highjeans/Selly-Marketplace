import React, { useState } from 'react';
import styles from './ReviewItem.module.css';
import { z } from 'zod';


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
    onEdit: (reviewId: string, newText: string) => void;
}

const ReviewItem: React.FC<ReviewItemProps> = ({
                                                   review,
                                                   onDelete,
                                                   onEdit,
                                               }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedText, setEditedText] = useState(review.reviewText);

    const handleDelete = () => {
        onDelete(review.reviewId);
    };

    const handleEditClick = () => {
        setIsEditing(true);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onEdit(review.reviewId, editedText);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditedText(review.reviewText);
        setIsEditing(false);
    };

    return (
        <form className="reviewItemForm" onSubmit={handleSave}>
            <div className={styles.reviewContainer}>
                <div className={styles.reviewHeaderIcons}>
                    <p className={styles.reviewHeader}>{review.reviewer}</p>
                    <div className={styles.iconGroup}>
                      <span className={styles.icon} onClick={handleEditClick}>
                         Edit
                      </span>
                        <span className={styles.icon} onClick={handleDelete}>
                          Delete
                      </span>
                    </div>
                </div>
                <p className={styles.stars}>
                    {'★'.repeat(Math.round(review.starRating))}
                </p>
                {isEditing ? (
                    <textarea
                        className={styles.reviewText}
                        value={editedText}
                        onChange={(e) => setEditedText(e.target.value)}
                    />
                ) : (
                    <p className={styles.reviewText}>{review.reviewText}</p>
                )}
                {isEditing && (
                    <div>
                        <button type="submit">Save</button>
                        <button type="button" onClick={handleCancel}>
                            Cancel
                        </button>
                    </div>
                )}
            </div>
        </form>
    );
};

export default ReviewItem;
