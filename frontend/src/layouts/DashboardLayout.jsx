import {
    BarChart3,
    ClipboardList,
    FileCheck2,
    FileText,
    LogOut,
    Map,
    MessageSquare,
    Package,
    Percent,
    RefreshCcw,
    Settings,
    ShoppingCart,
    Truck,
    Users,
    Warehouse,
    WalletCards,
} from "lucide-react";

import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const navigation = [
        {
            label: "Overview",
            items: [
                {
                    label: "Dashboard",
                    path: "/dashboard",
                    icon: BarChart3,
                    roles: ["ADMIN", "SALESPERSON", "DEALER"],
                },
            ],
        },

        {
            label: "Sales",
            items: [
                {
                    label: "Products",
                    path: "/products",
                    icon: Package,
                    roles: ["ADMIN", "SALESPERSON", "DEALER"],
                },
                {
                    label: "Orders",
                    path: "/orders",
                    icon: ShoppingCart,
                    roles: ["ADMIN", "SALESPERSON", "DEALER"],
                },
                {
                    label: "Order Items",
                    path: "/order-items",
                    icon: ClipboardList,
                    roles: ["ADMIN", "SALESPERSON", "DEALER"],
                },
                {
                    label: "Dealers",
                    path: "/dealers",
                    icon: Users,
                    roles: ["ADMIN", "SALESPERSON"],
                },
                {
                    label: "Schemes",
                    path: "/schemes",
                    icon: Percent,
                    roles: ["ADMIN", "SALESPERSON", "DEALER"],
                },
                {
                    label: "Payments",
                    path: "/payments",
                    icon: WalletCards,
                    roles: ["ADMIN", "SALESPERSON", "DEALER"],
                },
            ],
        },

        {
            label: "Operations",
            items: [
                {
                    label: "Inventory",
                    path: "/inventory",
                    icon: Warehouse,
                    roles: ["ADMIN"],
                },
                {
                    label: "Returns",
                    path: "/returns",
                    icon: RefreshCcw,
                    roles: ["ADMIN", "SALESPERSON", "DEALER"],
                },
                {
                    label: "Invoices",
                    path: "/invoices",
                    icon: FileText,
                    roles: ["ADMIN", "SALESPERSON", "DEALER"],
                },
            ],
        },

        {
            label: "Field Operations",
            items: [
                {
                    label: "Sales Team",
                    path: "/salespersons",
                    icon: Users,
                    roles: ["ADMIN", "SALESPERSON"],
                },
                {
                    label: "Beats",
                    path: "/beats",
                    icon: Map,
                    roles: ["ADMIN", "SALESPERSON"],
                },
                {
                    label: "Van Trips",
                    path: "/van-trips",
                    icon: Truck,
                    roles: ["ADMIN", "SALESPERSON"],
                },
            ],
        },

        {
            label: "Compliance",
            items: [
                {
                    label: "E-Invoices",
                    path: "/e-invoices",
                    icon: FileCheck2,
                    roles: ["ADMIN"],
                },
                {
                    label: "E-Way Bills",
                    path: "/e-way-bills",
                    icon: ClipboardList,
                    roles: ["ADMIN"],
                },
            ],
        },

        {
            label: "System",
            items: [
                {
                    label: "Contact Form",
                    path: "/contact-form",
                    icon: MessageSquare,
                    roles: ["DEALER"],
                },
                {
                    label: "Settings",
                    path: "/settings",
                    icon: Settings,
                    roles: ["ADMIN", "SALESPERSON", "DEALER"],
                },
            ],
        },
    ];

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div
            style={{
                width: "100%",
                flex: "1 0 auto",
                minHeight: 0,
                background: "#f5f7fb",
                display: "flex",
            }}
        >
            {/* ==================== SIDEBAR ==================== */}

            <aside
                style={{
                    width: "250px",
                    background: "#111827",
                    color: "#ffffff",
                    alignSelf: "stretch",
                    display: "flex",
                    flexDirection: "column",
                    flexShrink: 0,
                }}
            >
                {/* Brand */}

                <div
                    style={{
                        padding: "22px 20px",
                        borderBottom:
                            "1px solid rgba(255,255,255,0.08)",
                        flexShrink: 0,
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "11px",
                        }}
                    >
                        <div
                            style={{
                                width: "38px",
                                height: "38px",
                                borderRadius: "10px",
                                background: "#ffffff",
                                color: "#111827",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 800,
                            }}
                        >
                            WD
                        </div>

                        <div>
                            <div
                                style={{
                                    fontWeight: 700,
                                    fontSize: "15px",
                                }}
                            >
                                Wholesale
                            </div>

                            <div
                                style={{
                                    color: "#9ca3af",
                                    fontSize: "11px",
                                }}
                            >
                                Distribution
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation */}

                <nav
                    style={{
                        flex: 1,
                        minHeight: 0,
                        padding: "18px 12px",
                        overflowY: "auto",
                    }}
                >
                    {navigation.map((section) => {
                        const visibleItems =
                            section.items.filter((item) =>
                                item.roles.includes(user?.role)
                            );

                        if (!visibleItems.length) {
                            return null;
                        }

                        return (
                            <div
                                key={section.label}
                                style={{
                                    marginBottom: "22px",
                                }}
                            >
                                {/* Section title */}

                                <div
                                    style={{
                                        padding: "0 10px 8px",
                                        color: "#6b7280",
                                        fontSize: "10px",
                                        fontWeight: 700,
                                        textTransform: "uppercase",
                                        letterSpacing: "0.08em",
                                    }}
                                >
                                    {section.label}
                                </div>

                                {/* Section items */}

                                {visibleItems.map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            style={({ isActive }) => ({
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "11px",
                                                padding: "10px 12px",
                                                marginBottom: "3px",
                                                borderRadius: "8px",
                                                textDecoration: "none",
                                                color: isActive
                                                    ? "#ffffff"
                                                    : "#9ca3af",
                                                background: isActive
                                                    ? "#1f2937"
                                                    : "transparent",
                                                fontSize: "14px",
                                                fontWeight: isActive
                                                    ? 600
                                                    : 500,
                                            })}
                                        >
                                            <Icon size={18} />

                                            <span>
                                                {item.label}
                                            </span>
                                        </NavLink>
                                    );
                                })}
                            </div>
                        );
                    })}
                </nav>

                {/* ==================== USER AREA ==================== */}

                <div
                    style={{
                        padding: "14px",
                        borderTop:
                            "1px solid rgba(255,255,255,0.08)",
                        flexShrink: 0,
                    }}
                >
                    {/* User information */}

                    <div
                        style={{
                            padding: "10px",
                            marginBottom: "8px",
                            borderRadius: "8px",
                            background: "#1f2937",
                        }}
                    >
                        <div
                            style={{
                                fontWeight: 600,
                                fontSize: "13px",
                            }}
                        >
                            {user?.username}
                        </div>

                        <div
                            style={{
                                color: "#9ca3af",
                                fontSize: "11px",
                                marginTop: "2px",
                            }}
                        >
                            {user?.role}
                        </div>
                    </div>

                    {/* Logout */}

                    <button
                        type="button"
                        onClick={handleLogout}
                        style={{
                            width: "100%",
                            border: "none",
                            background: "transparent",
                            color: "#9ca3af",
                            padding: "9px 10px",
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            cursor: "pointer",
                            borderRadius: "8px",
                            textAlign: "left",
                        }}
                    >
                        <LogOut size={17} />

                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            {/* ==================== MAIN AREA ==================== */}

            <div
                style={{
                    flex: 1,
                    minWidth: 0,
                    minHeight: 0,
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                {/* Topbar */}

                <header
                    style={{
                        height: "64px",
                        minHeight: "64px",
                        background: "#ffffff",
                        borderBottom:
                            "1px solid #e5e7eb",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0 28px",
                        flexShrink: 0,
                    }}
                >
                    <div>
                        <span
                            style={{
                                fontSize: "14px",
                                color: "#6b7280",
                            }}
                        >
                            B2B Distribution Management
                        </span>
                    </div>

                    {/* Current user */}

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                        }}
                    >
                        <div
                            style={{
                                width: "34px",
                                height: "34px",
                                borderRadius: "50%",
                                background: "#111827",
                                color: "#ffffff",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "13px",
                                fontWeight: 700,
                            }}
                        >
                            {user?.username
                                ?.charAt(0)
                                ?.toUpperCase()}
                        </div>

                        <div>
                            <div
                                style={{
                                    fontSize: "13px",
                                    fontWeight: 600,
                                }}
                            >
                                {user?.username}
                            </div>

                            <div
                                style={{
                                    fontSize: "11px",
                                    color: "#6b7280",
                                }}
                            >
                                {user?.role}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}

                <main
                    style={{
                        padding: "28px",
                        flex: 1,
                        minHeight: 0,
                        minWidth: 0,
                    }}
                >
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;