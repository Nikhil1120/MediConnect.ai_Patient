import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ArrowRight } from "lucide-react";

import AuthLayout from "../components/Layout/Authlayout.jsx";
import Button from "../components/common/Button";
import Input from "../components/common/Input";

import { registerUser, loginUser, getCurrentUser } from "../services/authService";
import { loginSuccess } from "../redux/features/auth/authSlice";

function Register() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
    });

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
            await registerUser(formData);

            // Automatically sign in after successful registration.
            const tokenData = await loginUser({
                email: formData.email,
                password: formData.password,
            });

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
                err.response?.data?.detail || "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Join MediConnect AI for easier access to healthcare information."
            footer={
                <p className="auth-switch">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            }
        >
            <form className="auth-form" onSubmit={handleSubmit}>
                {error && <div className="form-error">{error}</div>}

                <Input
                    label="Full name"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />

                <Input
                    label="Email address"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <Input
                    label="Password"
                    name="password"
                    type="password"
                    placeholder="At least 8 characters"
                    value={formData.password}
                    onChange={handleChange}
                    required
                />

                <Button type="submit" disabled={loading} className="auth-submit">
                    {loading ? "Creating account..." : "Create account"}
                    {!loading && <ArrowRight size={18} />}
                </Button>

                <p className="auth-note">
                    By creating an account, you agree to use MediConnect AI as a
                    healthcare information assistant, not as a replacement for
                    professional medical care.
                </p>
            </form>
        </AuthLayout>
    );
}

export default Register;
