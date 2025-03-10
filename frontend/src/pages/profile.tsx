import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import { useState, ChangeEvent, useRef, useEffect } from 'react';
import env from '@/lib/env';

const Profile = () => {
    const { token } = useAuth();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [userData, setUserData] = useState({
        name: "John Doe",
        contact: "+44 7111222333",
        paymentType: "PayPal",
        bio: "Hi, I sell pretty much anything you want! I am a first-year Business student and love dogs!",
        avatarUrl: "https://via.placeholder.com/150",
    });
    const [initialUserData, setInitialUserData] = useState(userData);
    const [reviews, setReviews] = useState<{ reviewer: string; rating: number; comment: string }[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const doFetch = async () => {
            if (!token) {
                setError("No authentication token found");
                setLoading(false);
                return;
            }

            try {
                const userDataResponse = await fetch(env.VITE_API_URL + "/profiles/me", {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });

                if (!userDataResponse.ok) {
                    throw new Error("Error fetching profile");
                }

                const userData = await userDataResponse.json();
                setUserData(userData);
                setInitialUserData(userData);

                const reviewsResponse = await fetch(env.VITE_API_URL + "/profiles/me/reviews", {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });

                if (!reviewsResponse.ok) {
                    throw new Error("Error fetching reviews");
                }

                const reviewsData = await reviewsResponse.json();
                setReviews(reviewsData);
            } catch (err: unknown) {
                if (err instanceof Error) {
                    setError(err.message);
                    console.error(err);
                }
            } finally {
                setLoading(false);
            }
        };


        doFetch().catch((err) => console.error(err));
    }, [token]);

    const handleEdit = () => setIsEditing(true);
    const handleCancel = () => {
        setIsEditing(false);
        setAvatarPreview(null);
        setAvatarFile(null);
        setUserData(initialUserData);
    };

    const handleSave = async () => {
        try {
            if (!token) {
                throw new Error("Authentication token is missing");
            }

            let avatarUrl = userData.avatarUrl;

            if (avatarFile) {
                const formData = new FormData();
                formData.append('avatar', avatarFile);

                const uploadResponse = await fetch(env.VITE_API_URL + '/profiles/me/avatar', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                    body: formData,
                });

                if (!uploadResponse.ok) {
                    throw new Error('Failed to upload avatar');
                }

                const uploadData = await uploadResponse.json();
                avatarUrl = uploadData.avatarUrl;
            }

            const response = await fetch(env.VITE_API_URL + "/profiles/me", {
                method: "PUT",
                headers: {
                    "Content-type": "application/json",
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ ...userData, avatarUrl }),
            });

            if (!response.ok) {
                throw new Error("Failed profile update");
            }

            const data = await response.json();
            console.log("Profile updated:", data);
            setUserData(data);
            setIsEditing(false);
            setAvatarPreview(null);
            setAvatarFile(null);
            setInitialUserData(data); // save updated user data as initial data
        } catch (error) {
            console.error("Error updating profile:", error);
            alert("Failed to update profile. Please try again.");
        }
    };

    const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files ? event.target.files[0] : null;
        if (file) {
            setAvatarFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);  // preview image
            };
            reader.readAsDataURL(file);
        }
    };

    // trigger file input click when image is clicked
    const handleImageClick = () => {
        if (isEditing && fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    return (
        <div className="flex flex-col items-center w-full min-h-screen bg-primary-4 py-10">
            <div className="w-full max-w-4xl bg-white rounded-md shadow-lg p-8 transition-transform hover:scale-105">
                <h2 className="text-3xl font-semibold text-secondary-2 mb-6">Profile</h2>
                {loading ? (
                    <p>Loading...</p>
                ) : error ? (
                    <p className="text-red-500">{error}</p>
                ) : (
                    <div className="flex flex-col md:flex-row">
                        <div className="relative">
                            <div className="relative">
                                <img
                                    src={avatarPreview || userData.avatarUrl}
                                    alt="Avatar"
                                    className="w-40 h-40 rounded-full object-cover border-4 border-secondary-2 shadow-md cursor-pointer"
                                    onClick={handleImageClick}
                                />
                                {isEditing && (
                                    <div
                                        className="absolute inset-0 flex justify-center items-center bg-black bg-opacity-50 text-white text-lg font-semibold rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                                        onClick={handleImageClick}
                                    >
                                        Change Photo
                                    </div>
                                )}
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                accept="image/*"
                                onChange={handleAvatarChange}
                                className="hidden"
                            />
                        </div>

                        <div className="ml-0 md:ml-6 flex-1 mt-6 md:mt-0">
                            <div className="flex items-center justify-between">
                                {!isEditing ? (
                                    <h1 className="text-3xl font-semibold text-secondary-2">{userData.name}</h1>
                                ) : (
                                    <input
                                        type="text"
                                        name="name"
                                        value={userData.name}
                                        onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                                        className="border-b-2 border-gray-400 outline-none focus:border-primary-2 text-3xl font-semibold text-secondary-2"
                                    />
                                )}
                                {!isEditing ? (
                                    <Button onClick={handleEdit}>Edit Profile</Button>
                                ) : (
                                    <div className="space-x-2">
                                        <Button onClick={handleSave}>Save</Button>
                                        <Button onClick={handleCancel}>Cancel</Button>
                                    </div>
                                )}
                            </div>

                            <div className="mt-4 flex flex-wrap gap-4 text-sm text-secondary-3">
                                <div>
                                    <strong>Contact:</strong>{" "}
                                    {!isEditing ? (
                                        userData.contact
                                    ) : (
                                        <input
                                            type="text"
                                            name="contact"
                                            value={userData.contact}
                                            onChange={(e) => setUserData({ ...userData, contact: e.target.value })}
                                            className="border-b-2 border-gray-400 outline-none focus:border-primary-2"
                                        />
                                    )}
                                </div>
                                <div>
                                    <strong>Payment Type:</strong>{" "}
                                    {!isEditing ? (
                                        userData.paymentType
                                    ) : (
                                        <select
                                            name="paymentType"
                                            value={userData.paymentType}
                                            onChange={(e) => setUserData({ ...userData, paymentType: e.target.value })}
                                            className="border-b-2 border-gray-400 outline-none focus:border-primary-2"
                                        >
                                            <option value="PayPal">PayPal</option>
                                            <option value="Credit Card">Credit Card</option>
                                            <option value="Bank Transfer">Bank Transfer</option>
                                        </select>
                                    )}
                                </div>
                            </div>

                            <div className="mt-4 text-secondary-2">
                                <strong>Bio:</strong>
                                {!isEditing ? (
                                    <p className="mt-1">{userData.bio}</p>
                                ) : (
                                    <textarea
                                        name="bio"
                                        value={userData.bio}
                                        onChange={(e) => setUserData({ ...userData, bio: e.target.value })}
                                        rows={3}
                                        className="w-full mt-1 border-b-2 border-gray-400 outline-none focus:border-primary-2"
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-8">
                    <h3 className="text-2xl font-semibold text-secondary-2 mb-4">Reviews</h3>
                    {reviews.length > 0 ? (
                        <ul>
                            {reviews.map((review, index) => (
                                <li key={index} className="bg-secondary-5 p-4 rounded-md my-2">
                                    <p className="font-semibold text-secondary-1">{review.reviewer}</p>
                                    <p className="text-yellow-500">
                                        {"★".repeat(Math.round(review.rating))}
                                    </p>
                                    <p className="text-secondary-2">{review.comment}</p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-secondary-3">No reviews yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Profile;
