import React, { useState, useRef } from 'react';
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

const ReviewForm: React.FC<ReviewFormProps> = ({ onSubmit, reviewee, onClose }) => {
    const { token, user } = useAuth();
    const [reviewId, setReviewId] = useState('');
    const [starRating, setStarRating] = useState<number>(0);
    const [reviewText, setReviewText] = useState('');

    // Declare all refs unconditionally
    const commentRef = useRef<HTMLTextAreaElement>(null);
    const starRatingRef = useRef<HTMLInputElement>(null);
    const submitRef = useRef<HTMLButtonElement>(null);
    const returnRef = useRef<HTMLButtonElement>(null);

    // Conditional return happens after hooks have been declared
    if (token == null || user == null) {
        return <p>You must be logged in to leave a review.</p>;
    }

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
            } else {
                console.error('Failed to submit review. Status:', response.status);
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
                        ref={starRatingRef}
                        value={starRating || ''}
                        onChange={(e) => setStarRating(Number(e.target.value))}
                        min={1}
                        max={5}
                        autoFocus
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === 'ArrowDown') {
                                e.preventDefault();
                                commentRef.current?.focus();
                            }
                        }}
                        required
                    />
                </div>

                <div className={styles.inputGroup}>
                    <label>Comment: </label>
                    <textarea
                        ref={commentRef}
                        value={reviewText}
                        onChange={(e) => setReviewText(e.target.value)}
                        required
                        onKeyDown={(e) => {
                            if (e.key === 'ArrowUp') {
                                e.preventDefault();
                                starRatingRef.current?.focus();
                            }
                            if (e.key === 'Enter' || e.key === 'ArrowDown') {
                                e.preventDefault();
                                submitRef.current?.focus();
                            }
                        }}
                    />
                </div>

                <button
                    className={styles.buttons}
                    type="submit"
                    ref={submitRef}
                    onKeyDown={(e) => {
                        if (e.key === 'ArrowUp') {
                            e.preventDefault();
                            commentRef.current?.focus();
                        }
                        if (e.key === 'ArrowRight') {
                            e.preventDefault();
                            returnRef.current?.focus();
                        }
                    }}
                >
                    Submit Review
                </button>
                <button
                    className={styles.button2}
                    type="button"
                    ref={returnRef}
                    onClick={onClose}
                    onKeyDown={(e) => {
                        if (e.key === 'ArrowLeft') {
                            e.preventDefault();
                            submitRef.current?.focus();
                        }
                    }}
                >
                    Return
                </button>
            </form>
        </div>
    );
};

export default ReviewForm;

