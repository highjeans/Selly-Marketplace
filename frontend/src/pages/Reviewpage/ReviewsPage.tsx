//ReviewPage
import React, { useState } from 'react';
import styles from './ReviewPage.module.css';
import UserProfile from '../../components/reviews/ReviewProfile/ReviewProfile';
import ReviewList from '../../components/reviews/ReviewList/ReviewList';
import { ReviewItemType } from '../../components/reviews/ReviewItem/ReviewItem';
import ReviewForm from '../../components/reviews/ReviewsForm/ReviewForm';
import SearchBar from '../../components/reviews/ReviewSearch/ReviewSearch';

const ReviewsPage: React.FC = () => {
    const userData = {
        id: 'd7892b49-eef7-4c35-97f3-fa7c77a4983a',
        name: 'sam alcott',
        age: 19,
        address: '123 teignmouth road',
    };

    const [reviews, setReviews] = useState<ReviewItemType[]>([]);
    const [showForm, setShowForm] = useState(false);
    const reviewee = userData.name;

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
    };

    return (
        <>
            <div className={styles.pageWrapper}>
                <h1 className={styles.pageTitle}>
                    <a href="login">Review Page</a>
                </h1>
                <SearchBar />
                <div className={styles.reviewsPageContainer}>
                    <div className={styles.leftColumn}>
                        <UserProfile user={userData} />
                    </div>
                    <div className={styles.rightColumn}>
                        {!showForm && (
                            <button
                                className={styles.buttons}
                                onClick={() => setShowForm(true)}
                            >
                                Leave a Review
                            </button>
                        )}
                        {showForm && (
                            <ReviewForm
                                onSubmit={handleNewReview}
                                initialReviewee={reviewee}
                                onClose={() => setShowForm(false)}
                            />
                        )}
                        <ReviewList reviews={reviews} reviewee={reviewee} />
                    </div>
                </div>
            </div>
        </>
    );
};

export default ReviewsPage;
