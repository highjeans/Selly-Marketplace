import axios from 'axios';

type UUID = string;

interface Review {
    reviewId?: string;
    reviewText: string;
    starRating: number;
    createdAt?: string;
    reviewee: User;
    reviewer: User;
}

interface User {
    id?: string;
    fullName: string;
}

const API_BASE_URL = '/api/reviews';

export const createReview = async (
    review: Omit<Review, 'reviewId'>
): Promise<Review> => {
    const response = await axios.post<Review>(API_BASE_URL, review);
    return response.data;
};

export const updateReview = async (
    reviewId: UUID,
    reviewUpdates: Partial<Review>
): Promise<Review> => {
    const response = await axios.put<Review>(
        `${API_BASE_URL}/${reviewId}`,
        reviewUpdates
    );
    return response.data;
};

export const getAllReviews = async (): Promise<Review[]> => {
    const response = await axios.get<Review[]>(API_BASE_URL);
    return response.data;
};

export const getReviewsByReviewer = async (userId: UUID): Promise<Review[]> => {
    const response = await axios.get<Review[]>(
        `${API_BASE_URL}/reviewer/${userId}`
    );
    return response.data;
};

export const getReviewsByReviewee = async (userId: UUID): Promise<Review[]> => {
    const response = await axios.get<Review[]>(
        `${API_BASE_URL}/reviewee/${userId}`
    );
    return response.data;
};

export const deleteReview = async (reviewId: UUID): Promise<void> => {
    await axios.delete(`${API_BASE_URL}/${reviewId}`);
};

export const getReviewById = async (reviewId: string): Promise<Review> => {
    const response = await axios.get<Review>(`${API_BASE_URL}/${reviewId}`);
    return response.data;
};

export const getUserById = async (userId: string): Promise<User> => {
    const response = await axios.get<User>(`${API_BASE_URL}/${userId}`);
    const { fullName } = response.data;
    return { fullName };
};
