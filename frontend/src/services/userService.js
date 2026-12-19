
import api from "./api";

// Get logged-in patient's profile
export const getUserProfile = async () => {
    const response = await api.get("/users/me");
    return response.data;
};

// Update patient name and email
export const updateUserProfile = async (userData) => {
    const response = await api.put("/users/me", userData);
    return response.data;
};

// Change patient password
export const changeUserPassword = async (passwordData) => {
    const response = await api.put(
        "/users/me/password",
        passwordData
    );
    return response.data;
};
