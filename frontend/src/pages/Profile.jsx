
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    getUserProfile,
    updateUserProfile,
    changeUserPassword,
} from "../services/userService";

import "./Profile.css";

function Profile() {
    const [profile, setProfile] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
    });

    const [passwordData, setPasswordData] = useState({
        current_password: "",
        new_password: "",
        confirm_password: "",
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const [profileMessage, setProfileMessage] = useState("");
    const [passwordMessage, setPasswordMessage] = useState("");

    const [profileError, setProfileError] = useState("");
    const [passwordError, setPasswordError] = useState("");

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            setLoading(true);

            const data = await getUserProfile();

            setProfile(data);

            setFormData({
                name: data.name || "",
                email: data.email || "",
            });
        } catch (error) {
            setProfileError(
                error.response?.data?.detail || "Unable to load profile."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleProfileChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;

        setPasswordData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();

        setProfileMessage("");
        setProfileError("");

        try {
            setSaving(true);

            const response = await updateUserProfile(formData);

            setProfile((previous) => ({
                ...previous,
                name: response.name,
                email: response.email,
            }));

            setFormData({
                name: response.name,
                email: response.email,
            });

            setProfileMessage(
                response.message || "Profile updated successfully."
            );
        } catch (error) {
            setProfileError(
                error.response?.data?.detail || "Unable to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        setPasswordMessage("");
        setPasswordError("");

        if (
            passwordData.new_password !== passwordData.confirm_password
        ) {
            setPasswordError("New password and confirm password do not match.");
            return;
        }

        if (passwordData.new_password.length < 8) {
            setPasswordError("Password must contain at least 8 characters.");
            return;
        }

        try {
            setChangingPassword(true);

            const response = await changeUserPassword({
                current_password: passwordData.current_password,
                new_password: passwordData.new_password,
            });

            setPasswordMessage(
                response.message || "Password updated successfully."
            );

            setPasswordData({
                current_password: "",
                new_password: "",
                confirm_password: "",
            });
        } catch (error) {
            setPasswordError(
                error.response?.data?.detail || "Unable to change password."
            );
        } finally {
            setChangingPassword(false);
        }
    };

    if (loading) {
        return (
            <div className="profile-loading">
                <div className="profile-spinner"></div>
                <p>Loading your profile...</p>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <header className="profile-header">
                <div>
                    <Link to="/dashboard" className="profile-back-link">
                        ← Back to Dashboard
                    </Link>

                    <h1>My Profile</h1>
                    <p>Manage your personal information and account security.</p>
                </div>

                <div className="profile-avatar">
                    {profile?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
            </header>

            <div className="profile-content">

                {/* Personal Information */}
                <section className="profile-card">
                    <div className="profile-card-heading">
                        <div>
                            <h2>Personal Information</h2>
                            <p>Update your registered patient details.</p>
                        </div>
                        <span className="profile-icon">👤</span>
                    </div>

                    {profileError && (
                        <div className="profile-alert error">
                            {profileError}
                        </div>
                    )}

                    {profileMessage && (
                        <div className="profile-alert success">
                            {profileMessage}
                        </div>
                    )}

                    <form onSubmit={handleProfileSubmit}>
                        <div className="profile-form-group">
                            <label htmlFor="name">Full Name</label>
                            <input
                                id="name"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleProfileChange}
                                minLength={2}
                                maxLength={50}
                                required
                                placeholder="Enter your full name"
                            />
                        </div>

                        <div className="profile-form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleProfileChange}
                                required
                                placeholder="Enter your email"
                            />
                        </div>

                        <div className="profile-form-group">
                            <label>Account Status</label>
                            <div className="profile-status">
                                <span
                                    className={
                                        profile?.is_active ? "status-dot active" : "status-dot inactive"
                                    }
                                ></span>
                                {profile?.is_active ? "Active" : "Inactive"}
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="profile-primary-button"
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </form>
                </section>

                {/* Change Password */}
                <section className="profile-card">
                    <div className="profile-card-heading">
                        <div>
                            <h2>Change Password</h2>
                            <p>Keep your MediConnect account secure.</p>
                        </div>
                        <span className="profile-icon">🔒</span>
                    </div>

                    {passwordError && (
                        <div className="profile-alert error">
                            {passwordError}
                        </div>
                    )}

                    {passwordMessage && (
                        <div className="profile-alert success">
                            {passwordMessage}
                        </div>
                    )}

                    <form onSubmit={handlePasswordSubmit}>
                        <div className="profile-form-group">
                            <label htmlFor="current_password">
                                Current Password
                            </label>
                            <input
                                id="current_password"
                                type="password"
                                name="current_password"
                                value={passwordData.current_password}
                                onChange={handlePasswordChange}
                                required
                                autoComplete="current-password"
                                placeholder="Enter current password"
                            />
                        </div>

                        <div className="profile-form-group">
                            <label htmlFor="new_password">
                                New Password
                            </label>
                            <input
                                id="new_password"
                                type="password"
                                name="new_password"
                                value={passwordData.new_password}
                                onChange={handlePasswordChange}
                                minLength={8}
                                maxLength={128}
                                required
                                autoComplete="new-password"
                                placeholder="Enter new password"
                            />
                        </div>

                        <div className="profile-form-group">
                            <label htmlFor="confirm_password">
                                Confirm New Password
                            </label>
                            <input
                                id="confirm_password"
                                type="password"
                                name="confirm_password"
                                value={passwordData.confirm_password}
                                onChange={handlePasswordChange}
                                minLength={8}
                                maxLength={128}
                                required
                                autoComplete="new-password"
                                placeholder="Confirm new password"
                            />
                        </div>

                        <button
                            type="submit"
                            className="profile-primary-button"
                            disabled={changingPassword}
                        >
                            {changingPassword ? "Updating..." : "Update Password"}
                        </button>
                    </form>
                </section>

            </div>
        </div>
    );
}

export default Profile;
