//ReviewForm
import React, { useState } from 'react';
import styles from './ReviewForm.module.css';

interface ReviewFormProps {
    onSubmit: (review: {
        reviewer: string;
        reviewee: string;
        starRating: number;
        reviewText: string;
    }) => void;
    initialReviewee: string;
    onClose: () => void;
}

const ReviewForm: React.FC<ReviewFormProps> = ({
    onSubmit,
    initialReviewee,
    onClose,
}) => {
    const [reviewId, setReviewId] = useState('');
    const [reviewer, setReviewer] = useState('');
    const [reviewee, setReviewee] = useState(initialReviewee);
    const [starRating, setStarRating] = useState<number>(0);
    const [reviewText, setReviewText] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const payload = {
            reviewId,
            reviewer,
            reviewee,
            starRating,
            reviewText,
        };

        try {
            const response = await fetch('http://localhost:8080/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                console.log('Review submitted successfully');
                onSubmit(payload);
                setReviewId('');
                setReviewer('');
                setReviewee(initialReviewee);
                setStarRating(0);
                setReviewText('');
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
                    <label>Reviewer: </label>
                    <input
                        type="text"
                        value={reviewer}
                        onChange={(e) => setReviewer(e.target.value)}
                        required
                    />
                </div>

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
            </form>
        </div>
    );
};

export default ReviewForm;
