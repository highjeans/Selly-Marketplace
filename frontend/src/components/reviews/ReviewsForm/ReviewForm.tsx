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

            window.location.reload();

        } catch (error) {
            console.error('Error submitting review:', error);
        }
    };

    return (
        <div className="bg-primary-4 border-ridge m-[2px] rounded-[5px] border-[1px] border-[#4d4642] p-[5px]">
            <form onSubmit={handleSubmit}>
                <div className="mb-2.5 block font-sans font-semibold text-[#634836]">
                    <label>Rating (1 - 5): </label>
                    <input
                        type="number"
                        className="border-light-gray-1 bg-secondary-4 bg-opacity-5- text-secondary-2 box-border w-full rounded-[4px] border p-2 font-sans text-[0.7rem]"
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

                <div className="mb-2.5 block font-sans font-semibold text-[#634836]">
                    <label>Comment: </label>
                    <textarea
                        className="border-light-gray-1 bg-secondary-4 bg-opacity-5- text-secondary-2 box-border w-full rounded-[4px] border p-2 font-sans text-[0.7rem]"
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
                    className="text-light-gray-1 bg-primary-1 cursor-pointer rounded border-none p-2 px-4"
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
                    className="text-light-gray-1 bg-primary-1 float-right cursor-pointer rounded border-none p-2 px-4"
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
