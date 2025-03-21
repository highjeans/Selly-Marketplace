import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';
import { useParams } from 'react-router';
import { useState, ChangeEvent, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import env from '@/lib/env';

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
        profileImage: '',
    });
    const [initialUserData, setInitialUserData] = useState(userData);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const navigator = useNavigate();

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
        <div className="bg-primary-4 flex min-h-screen w-full flex-col items-center gap-y-2 py-10">
            <Button
                className="ml-auto flex flex-col items-center justify-between gap-y-2 sm:flex-row"
                onClick={() => {
                    logout();
                    navigator('/login');
                }}
            >
                Logout
            </Button>
            <div className="ml-auto w-full max-w-4xl rounded-md p-8">
                {/* Avatar section */}
                <div className="flex flex-col md:flex-row">
                    <div className="relative">
                        <div className="relative flex justify-center">
                            <img
                                src={
                                    avatarPreview ||
                                    'data:image/png;base64,' +
                                        userData.profileImage
                                }
                                className="border-secondary-2 h-50 w-50 max-w-none cursor-pointer rounded-full border-4 object-cover shadow-md"
                                onClick={
                                    isOwnProfile ? handleImageClick : undefined
                                }
                                alt={'Profile Avatar'}
                            />
                            {isEditing && isOwnProfile && (
                                <div
                                    className="bg-opacity-50 absolute inset-0 cursor-pointer items-center justify-center rounded-full bg-black text-lg font-semibold text-white opacity-0 transition-opacity hover:opacity-100"
                                    onClick={handleImageClick}
                                >
                                    Change Photo
                                </div>
                            )}
                        </div>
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
                        <div className="flex flex-col items-center justify-between gap-y-2 sm:flex-row">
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
                            {isOwnProfile && !isEditing ? (
                                <>
                                    <Button
                                        onClick={handleEdit}
                                        className="w-[140px] px-0"
                                    >
                                        Edit Profile
                                    </Button>
                                </>
                            ) : (
                                isOwnProfile && (
                                    <div className="flex flex-col items-center justify-between gap-x-2 gap-y-2 sm:flex-row">
                                        <Button onClick={handleSave}>
                                            Save
                                        </Button>
                                        <Button onClick={handleCancel}>
                                            Cancel
                                        </Button>
                                    </div>
                                )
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

                {/* Loading/Error handling */}
                {loading ? (
                    <p>Loading...</p>
                ) : error ? (
                    <p className="text-red-500">{error}</p>
                ) : null}
            </div>
        </div>
    );
};

export default Profile;
