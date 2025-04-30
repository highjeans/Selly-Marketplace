import React, { useState, useRef } from 'react';
import env from '@/lib/env';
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
    const { token, user } = useAuth();
    const [reviewId, setReviewId] = useState('');
    const [starRating, setStarRating] = useState<number>(0);
    const [reviewText, setReviewText] = useState('');

    const commentRef = useRef<HTMLTextAreaElement>(null);
    const starRatingRef = useRef<HTMLInputElement>(null);
    const submitRef = useRef<HTMLButtonElement>(null);
    const returnRef = useRef<HTMLButtonElement>(null);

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
        <div className="m-[2px] p-[5px] rounded-[5px] bg-primary-4 border-[1px] border-ridge border-[#4d4642]">
            <form onSubmit={handleSubmit}>
                <div className="block mb-2.5 font-semibold text-[#634836] font-sans">
                    <label>Rating (1 - 5): </label>
                    <input
                        type="number"
                        className="w-full p-2 border border-light-gray-1 rounded-[4px] bg-secondary-4 bg-opacity-5- box-border text-[0.7rem] text-secondary-2 font-sans"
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

                <div className="block mb-2.5 font-semibold text-[#634836] font-sans">
                    <label>Comment: </label>
                    <textarea
                        className="w-full p-2 border border-light-gray-1 rounded-[4px] bg-secondary-4 bg-opacity-5- box-border text-[0.7rem] text-secondary-2 font-sans"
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
                    className="text-light-gray-1 bg-primary-1 border-none p-2 px-4 rounded cursor-pointer"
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
                    className="text-light-gray-1 bg-primary-1 border-none p-2 px-4 rounded cursor-pointer float-right"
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
