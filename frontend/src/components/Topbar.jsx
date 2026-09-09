import {
    Bell,
    Menu,
    Search,
    ChevronDown,
    LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useState } from "react";

export default function Topbar({ onMenuClick }) {
    const { user, logout } = useAuth();
    const [profileOpen, setProfileOpen] = useState(false);

    const initials = user?.username
        ? user.username.substring(0, 2).toUpperCase()
        : "WD";

    return (
        <header className="topbar">
            <div className="topbar-left">
                <button
                    className="mobile-menu-button"
                    onClick={onMenuClick}
                >
                    <Menu size={22} />
                </button>

                <div className="search-box">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search anything..."
                    />

                    <span className="search-shortcut">
                        Ctrl K
                    </span>
                </div>
            </div>

            <div className="topbar-right">
                <button className="icon-button notification-button">
                    <Bell size={19} />
                    <span className="notification-dot" />
                </button>

                <div className="profile-wrapper">
                    <button
                        className="profile-button"
                        onClick={() =>
                            setProfileOpen(!profileOpen)
                        }
                    >
                        <div className="avatar">
                            {initials}
                        </div>

                        <div className="profile-info">
                            <strong>{user?.username}</strong>
                            <span>{user?.role}</span>
                        </div>

                        <ChevronDown size={17} />
                    </button>

                    {profileOpen && (
                        <div className="profile-menu">
                            <div className="profile-menu-header">
                                <strong>{user?.username}</strong>
                                <span>{user?.role}</span>
                            </div>

                            <button
                                onClick={logout}
                                className="profile-menu-item logout-item"
                            >
                                <LogOut size={17} />
                                Sign out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}