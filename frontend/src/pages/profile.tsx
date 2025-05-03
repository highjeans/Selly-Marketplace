import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import { Link, useParams } from 'react-router';
import { useState, ChangeEvent, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import env from '@/lib/env';

import { Pencil, Send, Trash2 } from 'lucide-react';

import { Loading } from '@/components/common/Loading';
import Rating from '@/components/common/Rating';

const Profile = () => {
    const { token, logout, user } = useAuth();
    const { profileId } = useParams();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [userData, setUserData] = useState({
        displayName: '',
        contact: '',
        paymentType: '',
        bio: '',
        profileImage: '' as string | null,
        id: '' as string,
        rating: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const navigator = useNavigate();

    const [avatarDeleted, setAvatarDeleted] = useState(false);

    const [originalData, setOriginalData] = useState(userData);

    const [imageRemovedMessage, setImageRemovedMessage] = useState(false);

    const isOwnProfile = !profileId || user?.id === profileId;

    useEffect(() => {
        const doFetch = async () => {
            if (!token) {
                setError('No authentication token found');
                setLoading(false);
                return;
            }

            try {
                const profileUrl = profileId
                    ? `${env.VITE_API_URL}/profiles/${profileId}` // view another user's profile
                    : `${env.VITE_API_URL}/profiles/me`; // view own profile

                const response = await fetch(profileUrl, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (!response.ok) throw new Error('Error fetching profile');

                const data = await response.json();
                setUserData(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unknown error');
            } finally {
                setLoading(false);
            }
        };

        doFetch();
    }, [token, profileId]);

    const handleEdit = () => {
        setOriginalData(userData);
        setIsEditing(true);
    };

    const handleCancel = () => {
        setUserData(originalData);
        setIsEditing(false);
        setAvatarPreview(null);
        setAvatarFile(null);
    };

    const handleSave = async () => {
        if (!userData.displayName.trim()) {
            alert('Display name cannot be empty!');
            return;
        }

        try {
            if (!token) throw new Error('Authentication token is missing');

            if (avatarDeleted) {
                const deleteResponse = await fetch(
                    `${env.VITE_API_URL}/profiles/me/avatar`,
                    {
                        method: 'DELETE',
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );
                if (!deleteResponse.ok)
                    throw new Error('Failed to delete avatar');
            }

            let avatarUrl = userData.profileImage;
            if (avatarFile) {
                const formData = new FormData();
                formData.append('avatar', avatarFile);
                const uploadResponse = await fetch(
                    `${env.VITE_API_URL}/profiles/me/avatar`,
                    {
                        method: 'POST',
                        headers: { Authorization: `Bearer ${token}` },
                        body: formData,
                    }
                );
                if (!uploadResponse.ok)
                    throw new Error('Failed to upload avatar');
                const uploadData = await uploadResponse.json();
                avatarUrl = uploadData.profileImage;
            }

            const response = await fetch(`${env.VITE_API_URL}/profiles/me`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    displayName: userData.displayName,
                    contact: userData.contact,
                    paymentType: userData.paymentType,
                    bio: userData.bio,
                    profileImage: avatarUrl,
                }),
            });
            if (!response.ok) throw new Error('Failed to update profile');

            const updatedProfile = await response.json();
            console.log('Profile updated:', updatedProfile);

            setUserData(updatedProfile);
            setIsEditing(false);
            setAvatarPreview(null);
            setAvatarFile(null);
            setAvatarDeleted(false);
            setImageRemovedMessage(false);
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
                setUserData((prev) => ({
                    ...prev,
                    profileImage: reader.result as string,
                }));
                console.log('selected file:', file);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleImageClick = () => {
        if (isEditing && fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    // handle delete avatar
    const handleDeleteAvatar = async () => {
        setAvatarPreview(null);
        setAvatarFile(null);
        setAvatarDeleted(true);
        setImageRemovedMessage(true);
        //alert('Profile picture deleted successfully.');
    };

    const handleViewReview = () => {
        navigator(`/reviews/${profileId || user?.id}`);
    };

    return (
        <div className="bg-primary-3 flex min-h-screen w-full flex-col items-center gap-y-2 rounded-2xl p-4 py-10">
            {isOwnProfile &&
                (!isEditing ? (
                    <Button className="ml-auto" onClick={logout}>
                        Logout
                    </Button>
                ) : (
                    <div className="ml-auto flex gap-2">
                        <Button
                            variant="secondary"
                            className="px-4 py-2 text-sm"
                            onClick={handleSave}
                        >
                            Save
                        </Button>
                        <Button
                            variant="secondary"
                            className="px-4 py-2 text-sm"
                            onClick={handleCancel}
                        >
                            Cancel
                        </Button>
                    </div>
                ))}

            <div className="w-full max-w-4xl rounded-md p-8">
                {/* Avatar section */}
                <div className="flex w-full flex-col gap-6 md:flex-row md:items-center">
                    <div className="relative">
                        <div className="relative h-50 w-50">
                            {userData.profileImage ? (
                                <img
                                    src={
                                        avatarPreview ||
                                        'data:image/png;base64,' +
                                            userData.profileImage
                                    }
                                    alt="User profile picture"
                                    className="h-full w-full cursor-pointer rounded-full object-cover shadow-lg"
                                    onClick={
                                        isOwnProfile
                                            ? handleImageClick
                                            : undefined
                                    }
                                />
                            ) : (
                                <div className="text-primary-4 bg-primary-1 flex h-50 w-50 items-center justify-center rounded-full border-(length:--border-hc) bg-gray-600 text-7xl shadow-lg">
                                    {userData.displayName
                                        ?.charAt(0)
                                        .toUpperCase() || '?'}
                                </div>
                            )}
                        </div>

                        {/* Pencil button */}
                        {isEditing && isOwnProfile && (
                            <button
                                onClick={handleImageClick}
                                className="bg-secondary-5 bg-opacity-60 text-secondary-1 hover:bg-opacity-80 hover:bg-secondary-4 absolute top-1 left-1 cursor-pointer rounded-full p-2 shadow transition"
                            >
                                <Pencil size={30} />
                            </button>
                        )}

                        {/* Remove message */}
                        {imageRemovedMessage && (
                            <div className="text-secondary-1 mt-2 text-sm font-semibold">
                                Profile image will be removed when saved
                            </div>
                        )}

                        {/* Delete button */}
                        {isOwnProfile && isEditing && userData.profileImage && (
                            <Button
                                variant="secondary"
                                className="mt-2 flex w-[200px] items-center justify-center gap-2 px-4"
                                onClick={handleDeleteAvatar}
                            >
                                <span>Delete Profile Picture</span>
                                <Trash2
                                    aria-label="Delete profile picture"
                                    size="16"
                                    className="mr-2"
                                />
                            </Button>
                        )}

                        {/* File input */}
                        {isOwnProfile && (
                            <input
                                type="file"
                                ref={fileInputRef}
                                accept="image/*"
                                onChange={handleAvatarChange}
                                className="hidden"
                            />
                        )}
                    </div>

                    <div className="mt-6 ml-0 flex-1 md:mt-0 md:ml-6">
                        <div className="flex w-full flex-wrap items-center justify-between">
                            {!isEditing ? (
                                <div>
                                    <label
                                        htmlFor="name"
                                        className="text-secondary-1 text-2xl font-bold"
                                    >
                                        {userData.displayName}
                                    </label>
                                    <Rating rating={userData.rating} />
                                </div>
                            ) : (
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    aria-label="name"
                                    value={userData.displayName}
                                    onChange={(e) =>
                                        setUserData({
                                            ...userData,
                                            displayName: e.target.value,
                                        })
                                    }
                                    className="focus:border-primary-2 text-secondary-1 border-b-2 border-gray-400 text-2xl font-semibold outline-none"
                                    maxLength={20}
                                />
                            )}
                            {isOwnProfile && !isEditing ? (
                                <>
                                    <Button
                                        variant="secondary"
                                        onClick={handleEdit}
                                        className="flex w-[140px] items-center justify-center gap-2 px-4"
                                    >
                                        <span>Edit Profile</span>
                                        <Pencil size="16" />
                                    </Button>
                                </>
                            ) : null}
                        </div>

                        <div className="text-secondary-1 mt-4 flex flex-col gap-2 sm:flex-row sm:justify-between">
                            <div>
                                <label htmlFor="contact" className="font-bold">
                                    Contact:
                                </label>{' '}
                                {!isEditing ? (
                                    userData.contact
                                ) : (
                                    <input
                                        type="text"
                                        id="contact"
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
                                <label
                                    htmlFor="paymentType"
                                    className="font-bold"
                                >
                                    Payment Type:
                                </label>{' '}
                                {!isEditing ? (
                                    userData.paymentType
                                ) : (
                                    <select
                                        id="paymentType"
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

                        <div className="text-secondary-1 mt-4">
                            <label htmlFor="bio" className="font-bold">
                                About:
                            </label>

                            {!isEditing ? (
                                <p className="mt-1">{userData.bio}</p>
                            ) : (
                                <textarea
                                    id="bio"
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
                {!isEditing && (
                    <div className="mt-6 flex w-full flex-col md:flex-row md:justify-between">
                        <Button
                            variant="tertiary"
                            onClick={handleViewReview}
                            className="mt-3 px-9"
                        >
                            View Reviews
                        </Button>

                        {!isOwnProfile && (
                            <Link
                                to={`/messages/${userData.id}`}
                                className="mt-3 flex min-w-fit basis-0 items-center justify-between md:px-4"
                            >
                                <Button
                                    variant="primary"
                                    className="flex items-center px-6"
                                >
                                    <Send
                                        aria-label="Message label"
                                        size="16"
                                        className="mr-2"
                                    />
                                    Send a Message
                                </Button>
                            </Link>
                        )}
                    </div>
                )}

                {/* Loading/Error handling */}
                {loading ? (
                    <Loading />
                ) : error ? (
                    <p className="text-red-500">{error}</p>
                ) : null}
            </div>
        </div>
    );
};

export default Profile;
