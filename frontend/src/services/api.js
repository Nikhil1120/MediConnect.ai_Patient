import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL;
const isLocalApiUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/i.test(
    configuredApiUrl || "",
);
const apiBaseUrl = import.meta.env.DEV
    ? configuredApiUrl || "http://127.0.0.1:8000"
    : isLocalApiUrl
      ? ""
      : configuredApiUrl || "";

const api = axios.create({
    baseURL: apiBaseUrl,
    headers: {
        "Content-Type": "application/json",
    },
});

// Automatically attach JWT token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default api;