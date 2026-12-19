
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Eye, EyeOff, ArrowRight, Mail, Lock } from "lucide-react";

import AuthLayout from "../components/layout/AuthLayout";
import Button from "../components/common/Button";
import Input from "../components/common/Input";

import { loginUser, getCurrentUser } from "../services/authService";
import { loginSuccess } from "../redux/features/auth/authSlice";

function Login() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const tokenData = await loginUser(formData);

            // Save token before requesting the current user.
            localStorage.setItem("token", tokenData.access_token);

            const user = await getCurrentUser();

            dispatch(
                loginSuccess({
                    user,
                    access_token: tokenData.access_token,
                })
            );

            navigate("/dashboard");
        } catch (err) {
            localStorage.removeItem("token");
            setError(
                err.response?.data?.detail || "Unable to sign in. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in to access your healthcare assistant."
            footer={
                <p className="auth-switch">
                    Don't have an account? <Link to="/register">Create account</Link>
                </p>
            }
        >
            <form className="auth-form" onSubmit={handleSubmit}>
                {error && <div className="form-error">{error}</div>}

                <Input
                    label="Email address"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <div className="password-field">
                    <Input
                        label="Password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword((previous) => !previous)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                </div>

                <Button type="submit" disabled={loading} className="auth-submit">
                    {loading ? "Signing in..." : "Sign in to MediConnect"}
                    {!loading && <ArrowRight size={18} />}
                </Button>

                <p className="auth-note">
                    <Lock size={14} /> Your account is protected with secure authentication.
                </p>
            </form>
        </AuthLayout>
    );
}

export default Login;
