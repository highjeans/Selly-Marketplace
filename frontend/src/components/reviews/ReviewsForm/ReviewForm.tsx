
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

const ReviewForm: React.FC<ReviewFormProps> = ({ onSubmit, initialReviewee, onClose}) => {
    const [reviewer, setReviewer] = useState('');
    const [reviewee, setReviewee] = useState(initialReviewee);
    const [starRating, setStarRating] = useState<number>(0);
    const [reviewText, setReviewText] = useState('');


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({ reviewer, reviewee, starRating, reviewText });
        // Reset the form fields after submission
        setReviewer('');
        setReviewee(initialReviewee);
        setStarRating(0);
        setReviewText('');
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
                            onClick= {onClose}
                        >
                            Return
                        </button>
                    </form>
                </div>


    );
};

export default ReviewForm;

