import React, { useState, useContext, useRef } from 'react';
import UserProfile from '../../components/reviews/ReviewProfile/ReviewProfile';
import ReviewList from '../../components/reviews/ReviewList/ReviewList';
import { ReviewItemType } from '../../components/reviews/ReviewItem/ReviewItem';
import ReviewForm from '../../components/reviews/ReviewsForm/ReviewForm';
import { useParams, useNavigate } from 'react-router';
import { useQuery, useQueryClient } from 'react-query';
import env from '@/lib/env';
import { AuthContext } from '../../providers/AuthProvider';



const ReviewsPage: React.FC = () => {
    const { revieweeId } = useParams<'revieweeId'>();
    const [_reviews, setReviews] = useState<ReviewItemType[]>([]);
    const [showForm, setShowForm] = useState(false);
    const { user: currentUser } = useContext(AuthContext);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);
    const queryClient = useQueryClient();


    const navigate = useNavigate();
    const reviewRef = useRef<HTMLButtonElement>(null);
    const profileRef = useRef<HTMLButtonElement>(null);

    const canLeaveReview = currentUser?.id !== revieweeId;

    const refreshAverageRating = () => {
        queryClient.invalidateQueries({
            queryKey: [`reviews/average-rating/${revieweeId}`],
        });
    };

    const queryProps = {
        queryKey: [`reviews/userdata/${revieweeId}`],
        queryFn: async () => {
            if (!revieweeId) {
                throw new Error('No revieweeId provided!');
            }

            const resProfile = await fetch(
                `${env.VITE_API_URL}/profiles/${revieweeId}`
            );

            if (!resProfile.ok) {
                throw new Error("Failed to fetch reviewee's profile :(");
            }

            return await resProfile.json();
        },
    };

    const results = useQuery<
        {
            profileId: string;
            displayName: string;
            contact: string;
            paymentType: string;
            bio: string;
            profileImage: string;
        },
        string
    >(queryProps);

    const reviewQuery = useQuery<ReviewItemType[], string>({
        queryKey: ['reviews', revieweeId],
        queryFn: async () => {
            if (!revieweeId) throw new Error('No revieweeId provided!');
            const res = await fetch(
                `${env.VITE_API_URL}/reviews/reviewee/${revieweeId}`
            );
            if (!res.ok) throw new Error('Failed to fetch reviews');
            return await res.json();
        },
        enabled: !!revieweeId,
    });

    const averageRatingQuery = useQuery<
        { revieweeId: string; averageRating: number },
        string
    >({
        queryKey: [`reviews/average-rating/${revieweeId}`],
        queryFn: async () => {
            if (!revieweeId) {
                throw new Error('No revieweeId provided!');
            }

            const res = await fetch(
                `${env.VITE_API_URL}/reviews/${revieweeId}/average-rating`
            );

            if (!res.ok) {
                throw new Error("Failed to fetch reviewee's average rating");
            }

            return await res.json();
        },
        enabled: !!revieweeId,
    });

    if (!revieweeId) return <p>No revieweeId provided!</p>;

    if (results.isLoading)
        return (
            <div className="text-secondary-1">
                <p>Loading user details...</p>
            </div>
        );

    if (results.status === 'error')
        return <p>Error fetching user details: {results.error.toString()}</p>;
    if (results.data == undefined)
        return (
            <p className="text-secondary-1">Failed to fetch user details.</p>
        );

    const handleNewReview = (data: {
        reviewer: string;
        reviewee: string;
        starRating: number;
        reviewText: string;
    }) => {
        const newReview: ReviewItemType = {
            reviewId: Date.now().toString(),
            ...data,
        };

        setReviews((prev) => [...prev, newReview]);
        setShowForm(false);
        setShowSuccessMessage(true);

        setTimeout(() => {
            setShowSuccessMessage(false);
        }, 7000);
    };

    const handleReturnProfile = () => {
        if (revieweeId) {
            navigate(`/profile/${revieweeId}`);
        } else {
            console.warn('No revieweeId available for navigation');
        }
    };

    return (
        <>
            <div className="m-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-secondary-1 font-sans text-[25px]">
                        <p>Reviews</p>
                    </h1>
                    <button
                        onClick={handleReturnProfile}
                        ref={profileRef}
                        className="bg-primary-1 text-light-gray-1 cursor-pointer rounded border-0 px-4 py-2"
                        onKeyDown={(e) => {
                            if (e.key === 'ArrowDown') {
                                e.preventDefault();
                                reviewRef.current?.focus();
                            }
                        }}
                    >
                        Return To Profile
                    </button>
                </div>
                <div className="flex w-full">
                    <div className="w-2/5 border-0">
                        <UserProfile
                            {...results.data}
                            reviewCount={reviewQuery.data?.length || 0}
                            averageRating={
                                averageRatingQuery.data?.averageRating || 0
                            }
                        />
                    </div>
                    <div className="w-3/5">
                        {canLeaveReview && !showForm && (
                            <button
                                type="button"
                                className="bg-primary-1 text-light-gray-1 cursor-pointer rounded border-0 px-4 py-2"
                                onClick={() => setShowForm(true)}
                                autoFocus
                                ref={reviewRef}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        setShowForm(true);
                                    }
                                    if (e.key === 'ArrowUp') {
                                        e.preventDefault();
                                        profileRef.current?.focus();
                                    }
                                }}
                            >
                                Leave a Review
                            </button>
                        )}
                        {showForm && (
                            <ReviewForm
                                onSubmit={handleNewReview}
                                reviewee={revieweeId}
                                onClose={() => setShowForm(false)}
                            />
                        )}

                        {showSuccessMessage && (
                            <p className="text-secondary-1">
                                Your review was submitted successfully!
                            </p>
                        )}

                        <ReviewList
                            reviewee={revieweeId}
                            displayName={results.data.displayName}
                            onRefreshRating={refreshAverageRating}
                        />
                    </div>
                </div>
            </div>
        </>
    );
};

export default ReviewsPage;
