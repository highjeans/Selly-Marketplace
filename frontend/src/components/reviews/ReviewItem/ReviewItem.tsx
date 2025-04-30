import React, { useRef, useState } from 'react';
import { z } from 'zod';
import { useAuth } from '@/hooks/useAuth';
import Input from '../../common/Input.tsx';

export const ZReviewItemType = z.object({
    reviewId: z.string(),
    reviewer: z.string(),
    reviewerId: z.string().optional(),
    reviewee: z.string(),
    starRating: z.number().int().min(1).max(5),
    reviewText: z.string(),
});

export type ReviewItemType = z.infer<typeof ZReviewItemType>;

interface ReviewItemProps {
    review: ReviewItemType;
    onDelete: (reviewId: string) => void;
    onEdit: (reviewId: string, newText: string, newRating: number) => void;
    isSelected?: boolean;
}

const ReviewItem: React.FC<ReviewItemProps> = ({
    review,
    onDelete,
    onEdit,
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedText, setEditedText] = useState(review.reviewText);
    const [editedRating, setEditedRating] = useState(review.starRating);
    const { user } = useAuth();

    const commentRef = useRef<HTMLInputElement>(null);
    const starRatingRef = useRef<HTMLInputElement>(null);
    const saveRef = useRef<HTMLButtonElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);
    const editRef = useRef<HTMLButtonElement>(null);
    const deleteRef = useRef<HTMLButtonElement>(null);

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
            <div className="border border-[#634836] rounded-[5px] my-[5px] bg-[rgba(161,123,68,0.8)] text-[#4d4642] p-[15px]">
                <div className="flex justify-between items-center">
                    <p className="m-[2px] font-sans text-secondary-1">{review.reviewer}</p>
                    {user?.id === review.reviewerId && !isEditing && (
                        <div className="flex items-center text-light-gray-1">
                            <span
                                className="ml-1 cursor-pointer text-base border border-light-gray-1 rounded-[5px] p-[0.1rem_0.2rem]"
                                onClick={handleEditClick}
                                autoFocus
                                onKeyDown={(e) => {
                                    if (e.key === 'ArrowRight') {
                                        e.preventDefault();
                                        deleteRef.current?.focus();
                                    }
                                }}
                            >
                                Edit
                            </span>
                            <span
                                className="ml-1 cursor-pointer text-base border border-light-gray-1 rounded-[5px] p-[0.1rem_0.2rem]"
                                onClick={handleDelete}
                                onKeyDown={(e) => {
                                    if (e.key === 'ArrowLeft') {
                                        e.preventDefault();
                                        editRef.current?.focus();
                                    }
                                }}
                            >
                                Delete
                            </span>
                        </div>
                    )}
                </div>
                <p className="text-[1.5rem] text-gold-1">
                    {'★'.repeat(Math.round(review.starRating))}
                </p>
                {isEditing ? (
                    <>
                        <Input
                            type="number"
                            ref={starRatingRef}
                            className="font-sans p-0 text-secondary-1 m-[2px] text-[0.8rem] break-words p-1"
                            value={editedRating}
                            onChange={(e) =>
                                setEditedRating(Number(e.target.value))
                            }
                            min={1}
                            max={5}
                            autoFocus
                            onKeyDown={(e) => {
                                if (
                                    e.key === 'Enter' ||
                                    e.key === 'ArrowDown'
                                ) {
                                    e.preventDefault();
                                    commentRef.current?.focus();
                                }
                            }}
                            required
                        />
                        <Input
                            className="font-sans p-0 text-secondary-1 m-[2px] text-[0.8rem] break-words p-1"
                            ref={commentRef}
                            value={editedText}
                            onChange={(e) => setEditedText(e.target.value)}
                            required
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowUp') {
                                    e.preventDefault();
                                    starRatingRef.current?.focus();
                                }
                                if (
                                    e.key === 'Enter' ||
                                    e.key === 'ArrowDown'
                                ) {
                                    e.preventDefault();
                                    saveRef.current?.focus();
                                }
                            }}
                        />
                    </>
                ) : (
                    <p className="font-sans p-0 text-secondary-1 m-[2px] text-[0.8rem] break-words">{review.reviewText}</p>
                )}
                {isEditing && (
                    <div>
                        <button
                            className="m-0 mr-1 border border-light-gray-1 rounded-[5px] p-1 text-light-gray-1"
                            type="submit"
                            ref={saveRef}
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowUp') {
                                    e.preventDefault();
                                    commentRef.current?.focus();
                                }
                                if (e.key === 'ArrowRight') {
                                    e.preventDefault();
                                    cancelRef.current?.focus();
                                }
                            }}
                        >
                            Save
                        </button>
                        <button
                            className="m-0 mr-2 border border-light-gray-1 rounded-[5px] p-1 text-light-gray-1"
                            type="button"
                            onClick={handleCancel}
                            ref={cancelRef}
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowLeft') {
                                    e.preventDefault();
                                    saveRef.current?.focus();
                                }
                                if (e.key === 'ArrowUp') {
                                    e.preventDefault();
                                    commentRef.current?.focus();
                                }
                            }}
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
