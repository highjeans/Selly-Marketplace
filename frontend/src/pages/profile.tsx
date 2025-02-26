import Button from '@/components/common/Button';
import { useAuth } from '@/hooks/useAuth';

import React, { useState, ChangeEvent } from "react";


const Profile = () => {

    const [isEditing, setIsEditing] = useState(false);

    // placeholders
    const [userData, setUserData] = useState({
        name: "John Doe",
        contact: "+44 7111222333",
        paymentType: "PayPal",
        bio: "Hi, I sell pretty much anything you want! I am a first-year Business student and love dogs!",
    });

    // Temporary profile image
    const profileImage = "https://via.placeholder.com/150";

    // Toggle edit mode
    const handleEdit = () => setIsEditing(true);
    const handleCancel = () => setIsEditing(false);

    // Save changes (in a real app, you'd call your backend API here)
    const handleSave = () => {
        // e.g. axios.put("/api/profile", userData)
        setIsEditing(false);
    };

    // Handle form changes
    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setUserData((prev) => ({ ...prev, [name]: value }));
    };

    return (
        <div className="flex flex-col items-center w-full min-h-screen bg-[#FAF3E0] py-10">
            <div className="w-full max-w-4xl bg-white rounded-md shadow-md p-6">
                {/* Profile Header */}
                <div className="flex items-center mb-6">
                    <img
                        src={profileImage}
                        alt="pfp"
                        className="w-42 h-42 rounded-full object-cover border-2 border-gray-200"
                    />
                    <div className="ml-4 flex-1">
                        {!isEditing ? (
                            <h1 className="text-2xl font-semibold text-gray-800">{userData.name}</h1>
                        ) : (
                            <input
                                type="text"
                                name="name"
                                value={userData.name}
                                onChange={handleChange}
                                className="border-b-2 border-gray-300 outline-none focus:border-blue-400 text-xl font-semibold text-gray-800"
                            />
                        )}

                        {/* Placeholder for star ratings, e.g., <StarRating /> */}
                        {/* <div className="mt-1">[Star Rating Placeholder]</div> */}
                    </div>
                    {!isEditing ? (
                        <button
                            onClick={handleEdit}
                            className="ml-auto bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
                        >
                            Edit Profile
                        </button>
                    ) : (
                        <div className="ml-auto space-x-2">
                            <button
                                onClick={handleSave}
                                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition"
                            >
                                Save
                            </button>
                            <button
                                onClick={handleCancel}
                                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition"
                            >
                                Cancel
                            </button>
                        </div>
                    )}
                </div>

                {/* Contact & Payment Type */}
                <div className="flex flex-wrap gap-4 text-sm text-gray-700 mb-4">
                    {/* Contact */}
                    <div>
                        <strong>Contact:</strong>{" "}
                        {!isEditing ? (
                            userData.contact
                        ) : (
                            <input
                                type="text"
                                name="contact"
                                value={userData.contact}
                                onChange={handleChange}
                                className="border-b-2 border-gray-300 outline-none focus:border-blue-400"
                            />
                        )}
                    </div>
                    {/* Payment Type */}
                    <div>
                        <strong>Payment Type:</strong>{" "}
                        {!isEditing ? (
                            userData.paymentType
                        ) : (
                            <select
                                name="paymentType"
                                value={userData.paymentType}
                                onChange={handleChange}
                                className="border-b-2 border-gray-300 outline-none focus:border-blue-400"
                            >
                                <option value="PayPal">PayPal</option>
                                <option value="Credit Card">Credit Card</option>
                                <option value="Bank Transfer">Bank Transfer</option>
                                {/* Add more as needed */}
                            </select>
                        )}
                    </div>
                </div>

                {/* Bio Section */}
                <div className="text-gray-700">
                    <strong>Bio:</strong>
                    {!isEditing ? (
                        <p className="mt-1">{userData.bio}</p>
                    ) : (
                        <textarea
                            name="bio"
                            value={userData.bio}
                            onChange={handleChange}
                            rows={3}
                            className="w-full mt-1 border-b-2 border-gray-300 outline-none focus:border-blue-400"
                        />
                    )}
                </div>
            </div>
        </div>
    );
};

export default Profile;


