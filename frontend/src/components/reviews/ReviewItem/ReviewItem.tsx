import React, { useState } from 'react';
import styles from './ReviewItem.module.css';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';

export const ZReviewItemType = z.object({
    reviewId: z.string(),
    reviewer: z.string(),
    reviewerId: z.string(),
    reviewee: z.string(),
    starRating: z.number().int().min(1).max(5),
    reviewText: z.string(),
});

export type ReviewItemType = z.infer<typeof ZReviewItemType>;

interface ReviewItemProps {
    review: ReviewItemType;
    onDelete: (reviewId: string) => void;
    onEdit: (reviewId: string, newText: string, newRating: number) => void;
}

const ReviewItem: React.FC<ReviewItemProps> = ({ review, onDelete, onEdit }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedText, setEditedText] = useState(review.reviewText);
    const [editedRating, setEditedRating] = useState(review.starRating);
    const { user } = useAuth();

    // Debug logs to inspect user and reviewerId values
    console.log("DEBUG: Logged-in user:", user);
    console.log("DEBUG: user.id:", user?.id);
    console.log("DEBUG: review.reviewerId:", review.reviewerId);
    console.log("DEBUG: review.reviewerId:", review.reviewerId);

    const handleDelete = () => {
        onDelete(review.reviewId);
    };

    const handleEditClick = () => {
        setIsEditing(true);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onEdit(review.reviewId, editedText, editedRating);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditedText(review.reviewText);
        setEditedRating(review.starRating);
        setIsEditing(false);
    };

    return (
        <form className="reviewItemForm" onSubmit={handleSave}>
            <div className={styles.reviewContainer}>
                <div className={styles.reviewHeaderIcons}>
                    <p className={styles.reviewHeader}>{review.reviewer}</p>
                    {user?.id === review.reviewerId && !isEditing && (
                        <div className={styles.iconGroup}>
                            <span className={styles.icon} onClick={handleEditClick}>
                                Edit
                            </span>
                            <span className={styles.icon} onClick={handleDelete}>
                                Delete
                            </span>
                        </div>
                    )}
                </div>
                <p className={styles.stars}>
                    {'★'.repeat(Math.round(review.starRating))}
                </p>
                {isEditing ? (
                    <>
                        <input
                            type="number"
                            className={styles.reviewText}
                            value={editedRating}
                            onChange={(e) => setEditedRating(Number(e.target.value))}
                            min={1}
                            max={5}
                            required
                        />
                        <textarea
                            className={styles.reviewText}
                            value={editedText}
                            onChange={(e) => setEditedText(e.target.value)}
                            required
                        />
                    </>
                ) : (
                    <p className={styles.reviewText}>{review.reviewText}</p>
                )}
                {isEditing && (
                    <div>
                        <button className={styles.edit} type="submit">
                            Save
                        </button>
                        <button
                            className={styles.edit}
                            type="button"
                            onClick={handleCancel}
                        >
                            Cancel
                        </button>
                    </div>
                )}
            </div>
        </form>
    );
};

export default ReviewItem;


