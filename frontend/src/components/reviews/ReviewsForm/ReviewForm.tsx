//ReviewForm
import React, { useState } from 'react';
import env from '@/lib/env';
import styles from './ReviewForm.module.css';
import { useAuth } from '@/hooks/useAuth';

interface ReviewFormProps {
    onSubmit: (review: {
        reviewer: string;
        reviewee: string;
        starRating: number;
        reviewText: string;
    }) => void;
    reviewee: string;
    onClose: () => void;
}

const ReviewForm: React.FC<ReviewFormProps> = ({
    onSubmit,
    reviewee,
    onClose,
}) => {
    const [showMessage, setShowMessage] = useState(false);
    const { token, user } = useAuth();
    const [reviewId, setReviewId] = useState('');
    const [starRating, setStarRating] = useState<number>(0);
    const [reviewText, setReviewText] = useState('');

    if (token == null || user == null)
        return <p>You must be logged in to leave a review:</p>;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const reviewer = user.id;
        const payload = {
            reviewId,
            reviewer,
            reviewee,
            starRating,
            reviewText,
        };

        try {
            const response = await fetch(`${env.VITE_API_URL}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                console.log('Review submitted successfully');
                onSubmit(payload);
                setReviewId('');
                setStarRating(0);
                setReviewText('');

                setShowMessage(true);

                setTimeout(() => {
                    setShowMessage(false);
                }, 5000);
            } else {
                console.error(
                    'Failed to submit review. Status:',
                    response.status
                );
            }
        } catch (error) {
            console.error('Error submitting review:', error);
        }
    };

    return (
        <div className={styles.ReviewFormContainer}>
            <form onSubmit={handleSubmit}>
                <div className={styles.inputGroup}>
                    <label>Rating (1 - 5): </label>
                    <input
                        type="number"
                        value={starRating || ''}
                        onChange={(e) => setStarRating(Number(e.target.value))}
                        min={1}
                        max={5}
                        required
                    />
                </div>

                <div className={styles.inputGroup}>
                    <label>Comment: </label>
                    <textarea
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        required
                    />
                </div>

                <button className={styles.buttons} type="submit">
                    Submit Review
                </button>
                <button
                    className={styles.button2}
                    type="button"
                    onClick={onClose}
                >
                    Return
                </button>

                {showMessage && (
                    <div style={{ color: 'green', marginTop: '1rem' }}>
                        Form submitted successfully!
                    </div>
                )}
            </form>
        </div>
    );
};

export default ReviewForm;
