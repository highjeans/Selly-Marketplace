//ReviewPage
import React, { useState, useContext, useRef } from 'react';
import styles from './ReviewPage.module.css';
import UserProfile from '../../components/reviews/ReviewProfile/ReviewProfile';
import ReviewList from '../../components/reviews/ReviewList/ReviewList';
import { ReviewItemType } from '../../components/reviews/ReviewItem/ReviewItem';
import ReviewForm from '../../components/reviews/ReviewsForm/ReviewForm';
import { useParams } from 'react-router';
import { useQuery } from 'react-query';
import env from '@/lib/env';
import { AuthContext } from '../../providers/AuthProvider';
//import { useNavigate } from 'react-router-dom';

const ReviewsPage: React.FC = () => {
    const { revieweeId } = useParams<'revieweeId'>();
    const [_reviews, setReviews] = useState<ReviewItemType[]>([]);
    const [showForm, setShowForm] = useState(false);
    const { user: currentUser } = useContext(AuthContext);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);

    //const navigate = useNavigate();

    const reviewRef = useRef<HTMLButtonElement>(null);
    const profileRef = useRef<HTMLAnchorElement>(null);

    const canLeaveReview = currentUser?.id !== revieweeId;

    const queryProps = {
        queryKey: [`reviews/userdata/${revieweeId}`],
        queryFn: async () => {
            if (!revieweeId) Promise.reject('No revieweeId provided!');
            const resEmail = await fetch(
                `${env.VITE_API_URL}/users/usersEmail?id=${revieweeId}`
            );

            if (!resEmail.ok)
                Promise.reject("Failed to fetch reviewee's email :(");
            const email = await resEmail.text();

            const resProfile = await fetch(
                `${env.VITE_API_URL}/profiles/${email}`
            );

            if (!resProfile.ok)
                Promise.reject("Failed to fetch reviewee's profile :(");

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

    if (!revieweeId) return <p>No revieweeId provided!</p>;


    if (results.status === 'error')
        return <p>Error fetching user details: {results.error.toString()}</p>;
    if (results.data == undefined) return <p>Failed to fetch user details.</p>;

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



    /*const handleReturnProfile = () => {
        if (revieweeId) {
            navigate(`/profile/${revieweeId}`);
        } else {
            console.warn('No revieweeId available for navigation');
        }
    };*/


    return (
        <>
            <div className={styles.pageWrapper}>
                <div className={styles.pageHeader}>
                    <h1 className={styles.pageTitle}>
                        <p>Reviews</p>
                    </h1>
                    <button
                        //onClick={handleReturnProfile}
                        className={styles.buttons}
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
                <div className={styles.reviewsPageContainer}>
                    <div className={styles.leftColumn}>
                        <UserProfile
                            {...results.data}
                            reviewCount={reviewQuery.data?.length || 0}
                            >
                        </UserProfile>

                    </div>
                    <div className={styles.rightColumn}>
                        {canLeaveReview && !showForm && (
                            <button
                                type="button"
                                className={styles.buttons}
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
                            <p className={styles.successMessage}>
                                Your review was submitted successfully!
                            </p>
                        )}
                        <ReviewList
                            reviewee={revieweeId}
                            displayName={results.data.displayName}
                        />
                    </div>
                </div>
            </div>
        </>
    );
};

export default ReviewsPage;
