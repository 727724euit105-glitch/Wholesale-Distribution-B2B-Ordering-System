import { useState } from "react";
import {
    Settings as SettingsIcon,
    User,
    Shield,
    Bell,
    Lock,
    LogOut,
    CheckCircle,
} from "lucide-react";
import "./Settings.css";

export default function Settings() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const [notifications, setNotifications] = useState(true);
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        setSaved(true);

        setTimeout(() => {
            setSaved(false);
        }, 2500);
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "/login";
    };

    return (
        <div className="page-container settings-page">

            {/* Header */}
            <div className="page-header">
                <div>
                    <h1>Settings</h1>
                    <p>
                        Manage your account and application preferences.
                    </p>
                </div>

                <div className="settings-header-icon">
                    <SettingsIcon size={24} />
                </div>
            </div>

            {/* Success */}
            {saved && (
                <div className="alert alert-success">
                    <CheckCircle size={18} />
                    Settings saved successfully.
                </div>
            )}

            <div className="settings-grid">

                {/* Profile */}
                <div className="card settings-card">

                    <div className="settings-card-header">
                        <div className="settings-icon">
                            <User size={20} />
                        </div>

                        <div>
                            <h2>Profile</h2>
                            <p>Your current account information.</p>
                        </div>
                    </div>

                    <div className="settings-info">

                        <div className="settings-row">
                            <span>Username</span>
                            <strong>
                                {user.username || "Not available"}
                            </strong>
                        </div>

                        <div className="settings-row">
                            <span>Role</span>
                            <span className="badge badge-info">
                                {user.role || "USER"}
                            </span>
                        </div>

                    </div>

                </div>

                {/* Security */}
                <div className="card settings-card">

                    <div className="settings-card-header">
                        <div className="settings-icon">
                            <Shield size={20} />
                        </div>

                        <div>
                            <h2>Security</h2>
                            <p>Account security information.</p>
                        </div>
                    </div>

                    <div className="settings-info">

                        <div className="settings-row">
                            <span>Authentication</span>
                            <strong>JWT Token</strong>
                        </div>

                        <div className="settings-row">
                            <span>Session</span>
                            <span className="badge badge-success">
                                Active
                            </span>
                        </div>

                    </div>

                </div>

                {/* Notifications */}
                <div className="card settings-card">

                    <div className="settings-card-header">
                        <div className="settings-icon">
                            <Bell size={20} />
                        </div>

                        <div>
                            <h2>Notifications</h2>
                            <p>Manage application notifications.</p>
                        </div>
                    </div>

                    <div className="settings-option">

                        <div>
                            <strong>Enable notifications</strong>

                            <p>
                                Receive notifications about important
                                application events.
                            </p>
                        </div>

                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={notifications}
                                onChange={(e) =>
                                    setNotifications(
                                        e.target.checked
                                    )
                                }
                            />

                            <span className="slider"></span>
                        </label>

                    </div>

                </div>

                {/* Application */}
                <div className="card settings-card">

                    <div className="settings-card-header">
                        <div className="settings-icon">
                            <SettingsIcon size={20} />
                        </div>

                        <div>
                            <h2>Application</h2>
                            <p>Wholesale Distribution system details.</p>
                        </div>
                    </div>

                    <div className="settings-info">

                        <div className="settings-row">
                            <span>Application</span>
                            <strong>
                                Wholesale Distribution
                            </strong>
                        </div>

                        <div className="settings-row">
                            <span>Backend</span>
                            <strong>
                                Spring Boot
                            </strong>
                        </div>

                        <div className="settings-row">
                            <span>Frontend</span>
                            <strong>
                                React + Vite
                            </strong>
                        </div>

                    </div>

                </div>

            </div>

            {/* Actions */}
            <div className="card settings-actions">

                <div className="settings-action">

                    <div className="settings-action-icon">
                        <Lock size={20} />
                    </div>

                    <div>
                        <strong>Account Security</strong>
                        <p>
                            Your account is protected using JWT
                            authentication and role-based access.
                        </p>
                    </div>

                </div>

                <div className="settings-buttons">

                    <button
                        className="btn btn-primary"
                        onClick={handleSave}
                    >
                        Save Settings
                    </button>

                    <button
                        className="btn btn-danger"
                        onClick={handleLogout}
                    >
                        <LogOut size={17} />
                        Logout
                    </button>

                </div>

            </div>

        </div>
    );
}