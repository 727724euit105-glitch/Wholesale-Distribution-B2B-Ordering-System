import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Package,
    ShoppingCart,
    Users,
    Warehouse,
    RefreshCcw,
    FileText,
    Plus,
    ArrowRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import productApi from "../api/productApi";
import orderApi from "../api/orderApi";
import dealerApi from "../api/dealerApi";
import inventoryApi from "../api/inventoryApi";

import StatCard from "../components/dashboard/StatCard";
import QuickAction from "../components/dashboard/QuickAction";
import StatusBadge from "../components/dashboard/StatusBadge";

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        products: 0,
        orders: 0,
        dealers: 0,
        inventory: 0,
    });

    const [recentOrders, setRecentOrders] = useState([]);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadDashboard = async () => {
            setLoading(true);

            try {
                const requests = [
                    productApi.getAll(0, 1),
                    orderApi.getAll(0, 5),
                ];

                if (
                    user?.role === "ADMIN" ||
                    user?.role === "SALESPERSON"
                ) {
                    requests.push(dealerApi.getAll(0, 1));
                }

                if (user?.role === "ADMIN") {
                    requests.push(inventoryApi.getAll());
                }

                const results = await Promise.all(requests);

                const productData = results[0];
                const orderData = results[1];

                setStats({
                    products: productData?.totalElements ?? 0,

                    orders: orderData?.totalElements ?? 0,

                    dealers:
                        user?.role === "ADMIN" ||
                        user?.role === "SALESPERSON"
                            ? results[2]?.totalElements ?? 0
                            : 0,

                    inventory:
                        user?.role === "ADMIN"
                            ? results[3]?.length ?? 0
                            : 0,
                });

                setRecentOrders(orderData?.content ?? []);
            } catch (error) {
                console.error(
                    "Dashboard loading failed:",
                    error
                );
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, [user]);

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2,
        }).format(value || 0);
    };

    const getGreeting = () => {
        const hour = new Date().getHours();

        if (hour < 12) {
            return "Good morning";
        }

        if (hour < 18) {
            return "Good afternoon";
        }

        return "Good evening";
    };

    return (
        <div>

            {/* =================================================
                HEADER
            ================================================= */}

            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "20px",
                    marginBottom: "28px",
                }}
            >
                <div>

                    <p
                        style={{
                            margin: 0,
                            color: "#6b7280",
                            fontSize: "14px",
                        }}
                    >
                        {getGreeting()},
                    </p>

                    <h1
                        style={{
                            margin: "4px 0 8px",
                            fontSize: "30px",
                            color: "#111827",
                        }}
                    >
                        {user?.username}
                    </h1>

                    <p
                        style={{
                            margin: 0,
                            color: "#6b7280",
                        }}
                    >
                        Here's what's happening in your
                        distribution business today.
                    </p>

                </div>

                <button
                    onClick={() => navigate("/orders")}
                    style={{
                        border: "none",
                        background: "#111827",
                        color: "#ffffff",
                        padding: "11px 16px",
                        borderRadius: "9px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        cursor: "pointer",
                        fontWeight: 600,
                    }}
                >
                    <Plus size={18} />
                    New Order
                </button>

            </div>


            {/* =================================================
                STATS
            ================================================= */}

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "repeat(auto-fit, minmax(210px, 1fr))",
                    gap: "16px",
                    marginBottom: "28px",
                }}
            >

                <StatCard
                    title="Products"
                    value={
                        loading
                            ? "—"
                            : stats.products
                    }
                    subtitle="Products in catalog"
                    icon={Package}
                    onClick={() =>
                        navigate("/products")
                    }
                />

                <StatCard
                    title="Orders"
                    value={
                        loading
                            ? "—"
                            : stats.orders
                    }
                    subtitle="Total orders"
                    icon={ShoppingCart}
                    onClick={() =>
                        navigate("/orders")
                    }
                />

                {(user?.role === "ADMIN" ||
                    user?.role === "SALESPERSON") && (
                    <StatCard
                        title="Dealers"
                        value={
                            loading
                                ? "—"
                                : stats.dealers
                        }
                        subtitle="Registered dealers"
                        icon={Users}
                        onClick={() =>
                            navigate("/dealers")
                        }
                    />
                )}

                {user?.role === "ADMIN" && (
                    <StatCard
                        title="Inventory"
                        value={
                            loading
                                ? "—"
                                : stats.inventory
                        }
                        subtitle="Inventory records"
                        icon={Warehouse}
                        onClick={() =>
                            navigate("/inventory")
                        }
                    />
                )}

            </div>


            {/* =================================================
                MAIN GRID
            ================================================= */}

            <div
                style={{
                    display: "grid",
                    gridTemplateColumns:
                        "minmax(0, 2fr) minmax(280px, 1fr)",
                    gap: "20px",
                }}
            >

                {/* =================================================
                    RECENT ORDERS
                ================================================= */}

                <section
                    style={{
                        background: "#ffffff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "16px",
                        overflow: "hidden",
                    }}
                >

                    <div
                        style={{
                            padding: "20px",
                            borderBottom:
                                "1px solid #e5e7eb",
                            display: "flex",
                            justifyContent:
                                "space-between",
                            alignItems: "center",
                        }}
                    >

                        <div>

                            <h2
                                style={{
                                    margin: 0,
                                    fontSize: "18px",
                                }}
                            >
                                Recent Orders
                            </h2>

                            <p
                                style={{
                                    margin:
                                        "4px 0 0",
                                    color: "#6b7280",
                                    fontSize: "13px",
                                }}
                            >
                                Latest orders from
                                your system
                            </p>

                        </div>

                        <button
                            onClick={() =>
                                navigate("/orders")
                            }
                            style={{
                                border: "none",
                                background:
                                    "transparent",
                                cursor: "pointer",
                                display: "flex",
                                alignItems:
                                    "center",
                                gap: "5px",
                                fontWeight: 600,
                            }}
                        >
                            View all
                            <ArrowRight size={15} />
                        </button>

                    </div>


                    {/* LOADING */}

                    {loading ? (

                        <div
                            style={{
                                padding: "40px",
                                textAlign: "center",
                                color: "#6b7280",
                            }}
                        >
                            Loading orders...
                        </div>

                    ) : recentOrders.length === 0 ? (

                        <div
                            style={{
                                padding: "40px",
                                textAlign: "center",
                                color: "#6b7280",
                            }}
                        >
                            No orders found.
                        </div>

                    ) : (

                        <div
                            style={{
                                overflowX: "auto",
                            }}
                        >

                            <table
                                style={{
                                    width: "100%",
                                    borderCollapse:
                                        "collapse",
                                }}
                            >

                                <thead>

                                <tr
                                    style={{
                                        background:
                                            "#f9fafb",
                                    }}
                                >

                                    <th
                                        style={thStyle}
                                    >
                                        Order
                                    </th>

                                    <th
                                        style={thStyle}
                                    >
                                        Dealer
                                    </th>

                                    <th
                                        style={thStyle}
                                    >
                                        Date
                                    </th>

                                    <th
                                        style={thStyle}
                                    >
                                        Amount
                                    </th>

                                    <th
                                        style={thStyle}
                                    >
                                        Status
                                    </th>

                                </tr>

                                </thead>


                                <tbody>

                                {recentOrders.map(
                                    (order) => (
                                        <tr
                                            key={
                                                order.id
                                            }
                                        >

                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                #{order.id}
                                            </td>

                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                {order.dealerName ||
                                                    "—"}
                                            </td>

                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                {order.orderDate ||
                                                    "—"}
                                            </td>

                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                {formatCurrency(
                                                    order.totalAmount
                                                )}
                                            </td>

                                            <td
                                                style={
                                                    tdStyle
                                                }
                                            >
                                                <StatusBadge
                                                    status={
                                                        order.status
                                                    }
                                                />
                                            </td>

                                        </tr>
                                    )
                                )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>


                {/* =================================================
                    QUICK ACTIONS
                ================================================= */}

                <section>

                    <div
                        style={{
                            marginBottom: "12px",
                        }}
                    >

                        <h2
                            style={{
                                margin: 0,
                                fontSize: "18px",
                            }}
                        >
                            Quick Actions
                        </h2>

                        <p
                            style={{
                                margin:
                                    "4px 0 0",
                                color: "#6b7280",
                                fontSize: "13px",
                            }}
                        >
                            Common operations
                        </p>

                    </div>


                    <div
                        style={{
                            display: "flex",
                            flexDirection:
                                "column",
                            gap: "10px",
                        }}
                    >

                        <QuickAction
                            title="Products"
                            description="Manage product catalog"
                            icon={Package}
                            onClick={() =>
                                navigate(
                                    "/products"
                                )
                            }
                        />

                        <QuickAction
                            title="Orders"
                            description="Create and manage orders"
                            icon={ShoppingCart}
                            onClick={() =>
                                navigate(
                                    "/orders"
                                )
                            }
                        />

                        {(user?.role === "ADMIN" ||
                            user?.role === "SALESPERSON") && (
                            <QuickAction
                                title="Dealers"
                                description="Manage dealer accounts"
                                icon={Users}
                                onClick={() =>
                                    navigate(
                                        "/dealers"
                                    )
                                }
                            />
                        )}

                        {user?.role === "ADMIN" && (
                            <QuickAction
                                title="Inventory"
                                description="Monitor stock levels"
                                icon={Warehouse}
                                onClick={() =>
                                    navigate(
                                        "/inventory"
                                    )
                                }
                            />
                        )}

                        <QuickAction
                            title="Returns"
                            description="Manage product returns"
                            icon={RefreshCcw}
                            onClick={() =>
                                navigate(
                                    "/returns"
                                )
                            }
                        />

                        <QuickAction
                            title="Invoices"
                            description="View generated invoices"
                            icon={FileText}
                            onClick={() =>
                                navigate(
                                    "/invoices"
                                )
                            }
                        />

                    </div>

                </section>

            </div>


            {/* =================================================
                DEALER CONTACT ADMIN FORM
                ONLY VISIBLE TO DEALER
            ================================================= */}



        </div>
    );
};


/* =========================================================
   TABLE STYLES
========================================================= */

const thStyle = {
    padding: "12px 20px",
    textAlign: "left",
    fontSize: "12px",
    color: "#6b7280",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
};

const tdStyle = {
    padding: "15px 20px",
    borderTop: "1px solid #f3f4f6",
    fontSize: "14px",
    color: "#374151",
};


export default Dashboard;