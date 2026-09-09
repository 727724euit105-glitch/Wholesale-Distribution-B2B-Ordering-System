import {
    BarChart3,
    Boxes,
    ChevronLeft,
    ChevronRight,
    ClipboardCheck,
    ClipboardList,
    FileCheck2,
    FileText,
    Gauge,
    Map,
    Package,
    RotateCcw,
    Settings,
    ShoppingCart,
    Store,
    Truck,
    Users,
    WalletCards,
    X,
    Zap,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navigation = [
    {
        section: "Overview",
        items: [
            {
                label: "Dashboard",
                path: "/dashboard",
                icon: Gauge,
                roles: ["ADMIN", "SALESPERSON", "DEALER"],
            },
        ],
    },

    {
        section: "Distribution",
        items: [
            {
                label: "Products",
                path: "/products",
                icon: Package,
                roles: ["ADMIN", "SALESPERSON", "DEALER"],
            },
            {
                label: "Inventory",
                path: "/inventory",
                icon: Boxes,
                roles: ["ADMIN"],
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
                icon: ClipboardCheck,
                roles: ["ADMIN", "SALESPERSON", "DEALER"],
            },
            {
                label: "Invoices",
                path: "/invoices",
                icon: FileText,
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
        section: "Partners",
        items: [
            {
                label: "Dealers",
                path: "/dealers",
                icon: Store,
                roles: ["ADMIN", "SALESPERSON"],
            },
            {
                label: "Salespersons",
                path: "/salespersons",
                icon: Users,
                roles: ["ADMIN", "SALESPERSON"],
            },
        ],
    },

    {
        section: "Operations",
        items: [
            {
                label: "Returns",
                path: "/returns",
                icon: RotateCcw,
                roles: ["ADMIN", "SALESPERSON", "DEALER"],
            },
            {
                label: "Schemes",
                path: "/schemes",
                icon: Zap,
                roles: ["ADMIN", "SALESPERSON", "DEALER"],
            },
            {
                label: "Van Trips",
                path: "/van-trips",
                icon: Truck,
                roles: ["ADMIN", "SALESPERSON"],
            },
            {
                label: "Beats",
                path: "/beats",
                icon: Map,
                roles: ["ADMIN", "SALESPERSON"],
            },
        ],
    },

    {
        section: "Compliance",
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
];

export default function Sidebar({
                                    collapsed,
                                    mobileOpen,
                                    onToggle,
                                    onClose,
                                }) {
    const { user } = useAuth();

    const role = user?.role;

    return (
        <>
            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={onClose}
                />
            )}

            <aside
                className={`sidebar ${
                    collapsed ? "sidebar-collapsed" : ""
                } ${
                    mobileOpen
                        ? "sidebar-mobile-open"
                        : ""
                }`}
            >
                {/* Sidebar Header */}
                <div className="sidebar-brand">
                    <div className="brand-mark">
                        <BarChart3 size={22} />
                    </div>

                    {!collapsed && (
                        <div className="brand-text">
                            <strong>Wholesale</strong>
                            <span>Distribution</span>
                        </div>
                    )}

                    <button
                        type="button"
                        className="mobile-close"
                        onClick={onClose}
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <div className="sidebar-content">
                    {navigation.map((group) => {
                        const visibleItems =
                            group.items.filter((item) =>
                                item.roles.includes(role)
                            );

                        if (!visibleItems.length) {
                            return null;
                        }

                        return (
                            <div
                                className="nav-group"
                                key={group.section}
                            >
                                {!collapsed && (
                                    <div className="nav-section-title">
                                        {group.section}
                                    </div>
                                )}

                                {visibleItems.map((item) => {
                                    const Icon = item.icon;

                                    return (
                                        <a
                                            key={item.path}
                                            href={item.path}
                                            className="nav-item"
                                            title={
                                                collapsed
                                                    ? item.label
                                                    : undefined
                                            }
                                            onClick={onClose}
                                        >
                                            <Icon size={19} />

                                            {!collapsed && (
                                                <span>
                                                    {item.label}
                                                </span>
                                            )}
                                        </a>
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>

                {/* Bottom Actions */}
                <div className="sidebar-bottom">
                    <a
                        href="/settings"
                        className="nav-item"
                        onClick={onClose}
                        title={
                            collapsed
                                ? "Settings"
                                : undefined
                        }
                    >
                        <Settings size={19} />

                        {!collapsed && (
                            <span>Settings</span>
                        )}
                    </a>

                    <button
                        type="button"
                        className="collapse-button"
                        onClick={onToggle}
                    >
                        {collapsed ? (
                            <ChevronRight size={18} />
                        ) : (
                            <ChevronLeft size={18} />
                        )}

                        {!collapsed && (
                            <span>
                                Collapse sidebar
                            </span>
                        )}
                    </button>
                </div>
            </aside>
        </>
    );
}