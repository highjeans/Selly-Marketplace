import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import { useState, ChangeEvent, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import env from '@/lib/env';
import { Loading } from '@/components/common/Loading';

const Profile = () => {
    const { token, logout } = useAuth();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [userData, setUserData] = useState({
        displayName: 'My Name',
        contact: '+44 7111022333',
        paymentType: 'PayPal',
        bio: 'Hi, I sell pretty much anything you want! I am a first-year Business student and love dogs!',
        profileImage: 'https://via.placeholder.com/150',
    });
    const [initialUserData, setInitialUserData] = useState(userData);
    const [reviews, setReviews] = useState<
        { reviewer: string; rating: number; comment: string }[]
    >([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const navigator = useNavigate();

    useEffect(() => {
        const doFetch = async () => {
            if (!token) {
                setError('No authentication token found');
                setLoading(false);
                return;
            }

            try {
                const userDataResponse = await fetch(
                    env.VITE_API_URL + '/profiles/me',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                console.log('User data response:', userDataResponse);

                if (!userDataResponse.ok) {
                    throw new Error('Error fetching profile');
                }

                const userData = await userDataResponse.json();

                console.log('Fetched user data:', userData);

                setUserData(userData);
                setInitialUserData(userData);

                const reviewsResponse = await fetch(
                    env.VITE_API_URL + '/profiles/me/reviews',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!reviewsResponse.ok) {
                    throw new Error('Error fetching reviews');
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
                throw new Error('Authentication token is missing');
            }

            let avatarUrl = userData.profileImage;

            if (avatarFile) {
                const formData = new FormData();
                formData.append('avatar', avatarFile);

                const uploadResponse = await fetch(
                    env.VITE_API_URL + '/profiles/me/avatar',
                    {
                        method: 'POST',
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        body: formData,
                    }
                );

                if (!uploadResponse.ok) {
                    throw new Error('Failed to upload avatar');
                }

                const uploadData = await uploadResponse.json();
                avatarUrl = uploadData.profileImage;
            }

            const response = await fetch(env.VITE_API_URL + '/profiles/me', {
                method: 'PUT',
                headers: {
                    'Content-type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ ...userData, avatarUrl }),
            });

            if (!response.ok) {
                throw new Error('Failed profile update');
            }

            const data = await response.json();
            console.log('Profile updated:', data);
            setUserData(data);
            setIsEditing(false);
            setAvatarPreview(null);
            setAvatarFile(null);
            setInitialUserData(data); // save updated user data as initial data
        } catch (error) {
            console.error('Error updating profile:', error);
            alert('Failed to update profile. Please try again.');
        }
    };

    const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files ? event.target.files[0] : null;
        if (file) {
            setAvatarFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string); // preview image
                console.log('selected file:', file);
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
        <div className="bg-primary-4 flex min-h-screen w-full flex-col items-center py-10">
            <div className="w-full max-w-4xl rounded-md bg-white p-8 shadow-lg">
                {/* Avatar section */}
                <div className="flex flex-col md:flex-row">
                    <div className="relative">
                        <div className="relative">
                            <img
                                src={
                                    avatarPreview ||
                                    'data:image/png;base64,' +
                                        userData.profileImage
                                }
                                className="border-secondary-2 h-40 w-40 cursor-pointer rounded-full border-4 object-cover shadow-md"
                                onClick={handleImageClick}
                            />
                            {isEditing && (
                                <div
                                    className="bg-opacity-50 absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black text-lg font-semibold text-white opacity-0 transition-opacity hover:opacity-100"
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

                    <div className="mt-6 ml-0 flex-1 md:mt-0 md:ml-6">
                        <div className="flex items-center justify-between">
                            {!isEditing ? (
                                <h1 className="text-secondary-2 text-3xl font-semibold">
                                    {userData.displayName}
                                </h1>
                            ) : (
                                <input
                                    type="text"
                                    name="name"
                                    value={userData.displayName}
                                    onChange={(e) =>
                                        setUserData({
                                            ...userData,
                                            displayName: e.target.value,
                                        })
                                    }
                                    className="focus:border-primary-2 text-secondary-2 border-b-2 border-gray-400 text-3xl font-semibold outline-none"
                                />
                            )}
                            {!isEditing ? (
                                <>
                                    <Button onClick={handleEdit}>
                                        Edit Profile
                                    </Button>

                                    <Button
                                        onClick={() => {
                                            logout();
                                            navigator('/login');
                                        }}
                                    >
                                        {' '}
                                        Logout
                                    </Button>
                                </>
                            ) : (
                                <div className="space-x-2">
                                    <Button onClick={handleSave}>Save</Button>
                                    <Button onClick={handleCancel}>
                                        Cancel
                                    </Button>
                                </div>
                            )}
                        </div>

                        <div className="text-secondary-3 mt-4 flex flex-wrap gap-4 text-sm">
                            <div>
                                <strong>Contact:</strong>{' '}
                                {!isEditing ? (
                                    userData.contact
                                ) : (
                                    <input
                                        type="text"
                                        name="contact"
                                        value={userData.contact}
                                        onChange={(e) =>
                                            setUserData({
                                                ...userData,
                                                contact: e.target.value,
                                            })
                                        }
                                        className="focus:border-primary-2 border-b-2 border-gray-400 outline-none"
                                    />
                                )}
                            </div>
                            <div>
                                <strong>Payment Type:</strong>{' '}
                                {!isEditing ? (
                                    userData.paymentType
                                ) : (
                                    <select
                                        name="paymentType"
                                        value={userData.paymentType}
                                        onChange={(e) =>
                                            setUserData({
                                                ...userData,
                                                paymentType: e.target.value,
                                            })
                                        }
                                        className="focus:border-primary-2 border-b-2 border-gray-400 outline-none"
                                    >
                                        <option value="PayPal">PayPal</option>
                                        <option value="Credit Card">
                                            Credit Card
                                        </option>
                                        <option value="Bank Transfer">
                                            Bank Transfer
                                        </option>
                                    </select>
                                )}
                            </div>
                        </div>

                        <div className="text-secondary-2 mt-4">
                            <strong>Bio:</strong>
                            {!isEditing ? (
                                <p className="mt-1">{userData.bio}</p>
                            ) : (
                                <textarea
                                    name="bio"
                                    value={userData.bio}
                                    onChange={(e) =>
                                        setUserData({
                                            ...userData,
                                            bio: e.target.value,
                                        })
                                    }
                                    rows={3}
                                    className="focus:border-primary-2 mt-1 w-full border-b-2 border-gray-400 outline-none"
                                />
                            )}
                        </div>
                    </div>
                </div>

                {/* Loading/Error handling */}
                {loading ? (
                    <Loading />
                ) : error ? (
                    <p className="text-red-500">{error}</p>
                ) : (
                    <div className="mt-8">
                        <h3 className="text-secondary-2 mb-4 text-2xl font-semibold">
                            Reviews
                        </h3>
                        {reviews.length > 0 ? (
                            <ul>
                                {reviews.map((review, index) => (
                                    <li
                                        key={index}
                                        className="bg-secondary-5 my-2 rounded-md p-4"
                                    >
                                        <p className="text-secondary-1 font-semibold">
                                            {review.reviewer}
                                        </p>
                                        <p className="text-yellow-500">
                                            {'★'.repeat(
                                                Math.round(review.rating)
                                            )}
                                        </p>
                                        <p className="text-secondary-2">
                                            {review.comment}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-secondary-3">No reviews yet.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
