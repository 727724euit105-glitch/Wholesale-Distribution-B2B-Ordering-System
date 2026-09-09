import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Login.css";

const Login = () => {
    const navigate = useNavigate();
    const { login, isAuthenticated, loading } = useAuth();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");

        if (!username.trim() || !password) {
            setError("Please enter username and password.");
            return;
        }

        try {
            await login(username.trim(), password);
            navigate("/dashboard");
        } catch (err) {
            if (err.response?.status === 401) {
                setError("Invalid username or password.");
            } else if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else {
                setError(
                    "Unable to connect to the server. Please make sure the backend is running."
                );
            }
        }
    };

    return (
        <div className="login-page">

            {/* =========================
                SOCIAL MEDIA LINKS
            ========================== */}

            <div className="login-social-links">

                {/* FACEBOOK */}
                <a
                    href="https://www.facebook.com/profile.php?id=61563316923494"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Facebook"
                    title="Visit our Facebook page"
                >
                    <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path
                            fill="currentColor"
                            d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.235 2.686.235v2.97h-1.514c-1.491 0-1.956.93-1.956 1.885v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"
                        />
                    </svg>
                </a>


                {/* INSTAGRAM */}
                <a
                    href="https://www.instagram.com/karth_ick6793/?hl=en"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    title="Visit our Instagram page"
                >
                    <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <rect
                            x="3"
                            y="3"
                            width="18"
                            height="18"
                            rx="5"
                            ry="5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        />

                        <circle
                            cx="12"
                            cy="12"
                            r="4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        />

                        <circle
                            cx="17.5"
                            cy="6.5"
                            r="1.2"
                            fill="currentColor"
                        />
                    </svg>
                </a>


                {/* YOUTUBE */}
                <a
                    href="https://www.youtube.com/@Karthick-w4k5v"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="YouTube"
                    title="Visit our YouTube channel"
                >
                    <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path
                            fill="currentColor"
                            d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.57A3.01 3.01 0 0 0 .5 6.2 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.8 3.01 3.01 0 0 0 2.12 2.13c1.88.57 9.38.57 9.38.57s7.5 0 9.38-.57a3.01 3.01 0 0 0 2.12-2.13A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.8z"
                        />

                        <path
                            fill="#ffffff"
                            d="M9.75 15.5v-7l6 3.5-6 3.5z"
                        />
                    </svg>
                </a>

            </div>


            {/* =========================
                LEFT BLUE PANEL
            ========================== */}

            <section className="login-left">

                <div className="login-brand">

                    <div className="login-brand-logo">
                        WD
                    </div>

                    <div className="login-brand-name">
                        Wholesale Distribution
                    </div>

                </div>


                <div className="login-left-content">

                    <h1>
                        Level Up Your
                        <br />
                        <span className="login-highlight">
                            Wholesale Business
                        </span>
                    </h1>

                    <p className="login-left-description">
                        Manage your wholesale distribution operations,
                        dealers, orders, inventory, payments and sales
                        from one powerful B2B platform.
                    </p>


                    {/* FEATURE CARDS */}

                    <div className="login-features">

                        <div className="login-feature">

                            <div className="login-feature-icon">
                                📦
                            </div>

                            <div className="login-feature-content">

                                <h3>
                                    Smart Order Management
                                </h3>

                                <p>
                                    Create, manage and track wholesale
                                    orders efficiently from one place.
                                </p>

                            </div>

                        </div>


                        <div className="login-feature">

                            <div className="login-feature-icon">
                                👥
                            </div>

                            <div className="login-feature-content">

                                <h3>
                                    Dealer Management
                                </h3>

                                <p>
                                    Manage dealer accounts, credit limits,
                                    payments and business relationships.
                                </p>

                            </div>

                        </div>


                        <div className="login-feature">

                            <div className="login-feature-icon">
                                📊
                            </div>

                            <div className="login-feature-content">

                                <h3>
                                    Distribution Insights
                                </h3>

                                <p>
                                    Monitor inventory, sales, returns and
                                    distribution activities with ease.
                                </p>

                            </div>

                        </div>

                    </div>

                </div>


                <div className="login-left-bottom">
                    B2B Wholesale Distribution Management System
                </div>

            </section>


            {/* =========================
                RIGHT LOGIN PANEL
            ========================== */}

            <section className="login-right">

                <div className="login-box">

                    <div className="login-header">

                        <h2>
                            Welcome Back
                        </h2>

                        <p>
                            Sign in to your Wholesale Distribution account
                        </p>

                    </div>


                    <form
                        className="login-form"
                        onSubmit={handleSubmit}
                    >

                        {/* USERNAME */}

                        <div className="login-field">

                            <label htmlFor="username">
                                Username
                            </label>

                            <input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(event) =>
                                    setUsername(event.target.value)
                                }
                                placeholder="Enter username"
                                autoComplete="username"
                                disabled={loading}
                            />

                        </div>


                        {/* PASSWORD */}

                        <div className="login-field">

                            <label htmlFor="password">
                                Password
                            </label>

                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                                placeholder="Enter password"
                                autoComplete="current-password"
                                disabled={loading}
                            />

                        </div>


                        {/* ERROR */}

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}


                        {/* BUTTON */}

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading
                                ? "Signing in..."
                                : "Sign In"}
                        </button>

                    </form>


                    {/* DEVELOPMENT LOGIN */}

                    <div className="login-development">
                        Development login:{" "}
                        <strong>admin</strong>
                        {" / "}
                        <strong>admin123</strong>
                    </div>


                    <div className="login-copyright">
                        © 2026 Wholesale Distribution System
                    </div>

                </div>

            </section>

        </div>
    );
};

export default Login;