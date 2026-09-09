import React, { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2,
    X,
    ShoppingCart,
    ClipboardList,
    Clock3,
    CheckCircle2,
    XCircle,
} from "lucide-react";

import orderApi from "../api/orderApi";
import dealerApi from "../api/dealerApi";

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [dealers, setDealers] = useState([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [showModal, setShowModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);

    const [editingOrder, setEditingOrder] = useState(null);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const loggedInUser = useMemo(() => {
        try {
            return JSON.parse(
                localStorage.getItem("user") || "{}"
            );
        } catch {
            return {};
        }
    }, []);

    const role = loggedInUser?.role || "";

    const isAdmin = role === "ADMIN";
    const isSalesperson = role === "SALESPERSON";
    const isDealer = role === "DEALER";

    /*
     * =========================================================
     * PERMISSIONS
     * =========================================================
     */

    const canCreateOrder =
        isAdmin ||
        isSalesperson ||
        isDealer;

    const canChangeOrderStatus =
        isAdmin ||
        isSalesperson;

    /*
     * ADMIN + SALESPERSON:
     * manage all orders.
     *
     * DEALER:
     * manage only their own order.
     */
    const canEditOrder = (order) => {
        if (isAdmin || isSalesperson) {
            return true;
        }

        if (isDealer) {
            return (
                loggedInUser?.dealerId &&
                Number(order?.dealerId) ===
                Number(loggedInUser.dealerId)
            );
        }

        return false;
    };

    const canDeleteOrder = (order) => {
        if (isAdmin || isSalesperson) {
            return true;
        }

        if (isDealer) {
            return (
                loggedInUser?.dealerId &&
                Number(order?.dealerId) ===
                Number(loggedInUser.dealerId)
            );
        }

        return false;
    };

    /*
     * =========================================================
     * ORDER FORM
     * =========================================================
     */
    const [orderForm, setOrderForm] = useState({
        dealerId: "",
        status: "PENDING",
        orderDate: new Date()
            .toISOString()
            .split("T")[0],
    });

    /*
     * =========================================================
     * LOAD ORDERS
     * =========================================================
     *
     * IMPORTANT:
     * DEALERS SEE ALL ORDERS.
     */
    const loadOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await orderApi.getAll(
                0,
                100,
                "id",
                "asc"
            );

            const orderList = Array.isArray(
                data?.content
            )
                ? data.content
                : Array.isArray(data)
                    ? data
                    : [];

            setOrders(orderList);
        } catch (err) {
            console.error(
                "Failed to load orders:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.response?.data ||
                "Failed to load orders."
            );

            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    /*
     * =========================================================
     * LOAD DEALERS
     * =========================================================
     */
    const loadDealers = async () => {
        if (isDealer) {
            return;
        }

        try {
            const data = await dealerApi.getAll(
                0,
                100,
                "id",
                "asc"
            );

            const dealerList = Array.isArray(
                data?.content
            )
                ? data.content
                : Array.isArray(data)
                    ? data
                    : [];

            setDealers(dealerList);
        } catch (err) {
            console.error(
                "Failed to load dealers:",
                err
            );

            setDealers([]);
        }
    };

    /*
     * =========================================================
     * INITIAL LOAD
     * =========================================================
     */
    useEffect(() => {
        loadOrders();
        loadDealers();
    }, []);

    /*
     * =========================================================
     * STATISTICS
     * =========================================================
     */
    const orderStats = useMemo(() => {
        return {
            total: orders.length,

            pending: orders.filter(
                (order) =>
                    order.status === "PENDING"
            ).length,

            confirmed: orders.filter(
                (order) =>
                    order.status === "CONFIRMED"
            ).length,

            success: orders.filter(
                (order) =>
                    order.status === "SUCCESS"
            ).length,

            cancelled: orders.filter(
                (order) =>
                    order.status === "CANCELLED"
            ).length,
        };
    }, [orders]);

    /*
     * =========================================================
     * SEARCH + FILTER
     * =========================================================
     */
    const filteredOrders = useMemo(() => {
        const search =
            searchTerm.toLowerCase().trim();

        return orders.filter((order) => {
            const matchesSearch =
                !search ||
                String(order.id || "")
                    .toLowerCase()
                    .includes(search) ||
                String(order.dealerName || "")
                    .toLowerCase()
                    .includes(search) ||
                String(order.dealerId || "")
                    .toLowerCase()
                    .includes(search) ||
                String(order.status || "")
                    .toLowerCase()
                    .includes(search) ||
                String(order.orderDate || "")
                    .toLowerCase()
                    .includes(search);

            const matchesStatus =
                statusFilter === "ALL" ||
                order.status === statusFilter;

            return (
                matchesSearch &&
                matchesStatus
            );
        });
    }, [
        orders,
        searchTerm,
        statusFilter,
    ]);

    /*
     * =========================================================
     * DEALER NAME
     * =========================================================
     */
    const getDealerName = (order) => {
        return (
            order?.dealerName ||
            order?.dealer?.dealerName ||
            (order?.dealerId
                ? `Dealer #${order.dealerId}`
                : "-")
        );
    };

    /*
     * =========================================================
     * STATUS CLASS
     * =========================================================
     */
    const getStatusClass = (status) => {
        switch (status) {
            case "PENDING":
                return "status-badge status-pending";

            case "CONFIRMED":
                return "status-badge status-confirmed";

            case "SUCCESS":
                return "status-badge status-completed";

            case "CANCELLED":
                return "status-badge status-cancelled";

            default:
                return "status-badge";
        }
    };

    /*
     * =========================================================
     * VALID STATUS TRANSITIONS
     * =========================================================
     *
     * Backend rules:
     *
     * PENDING
     *   -> CONFIRMED
     *   -> CANCELLED
     *
     * CONFIRMED
     *   -> SUCCESS
     *   -> CANCELLED
     */
    const getAllowedNextStatuses = (
        currentStatus
    ) => {
        switch (currentStatus) {
            case "PENDING":
                return [
                    "PENDING",
                    "CONFIRMED",
                    "CANCELLED",
                ];

            case "CONFIRMED":
                return [
                    "CONFIRMED",
                    "SUCCESS",
                    "CANCELLED",
                ];

            case "SUCCESS":
                return ["SUCCESS"];

            case "CANCELLED":
                return ["CANCELLED"];

            default:
                return [currentStatus];
        }
    };

    /*
     * =========================================================
     * ADD ORDER
     * =========================================================
     */
    const handleAddOrder = () => {
        if (!canCreateOrder) {
            return;
        }

        setEditingOrder(null);

        setOrderForm({
            dealerId: isDealer
                ? String(
                    loggedInUser?.dealerId || ""
                )
                : "",
            status: "PENDING",
            orderDate: new Date()
                .toISOString()
                .split("T")[0],
        });

        setError("");
        setShowModal(true);
    };

    /*
     * =========================================================
     * EDIT ORDER
     * =========================================================
     */
    const handleEditOrder = (order) => {
        if (!canEditOrder(order)) {
            alert(
                "You can only edit your own orders."
            );
            return;
        }

        setEditingOrder(order);

        setOrderForm({
            dealerId: String(
                order?.dealerId || ""
            ),
            status:
                order?.status || "PENDING",
            orderDate:
                order?.orderDate ||
                new Date()
                    .toISOString()
                    .split("T")[0],
        });

        setError("");
        setShowModal(true);
    };

    /*
     * =========================================================
     * VIEW ORDER
     * =========================================================
     */
    const handleViewOrder = async (order) => {
        try {
            setError("");

            const data =
                await orderApi.getById(
                    order.id
                );

            setSelectedOrder(data);
            setShowViewModal(true);
        } catch (err) {
            console.error(
                "Failed to load order:",
                err
            );

            setSelectedOrder(order);
            setShowViewModal(true);
        }
    };

    /*
     * =========================================================
     * CLOSE FORM MODAL
     * =========================================================
     */
    const closeModal = () => {
        setShowModal(false);
        setEditingOrder(null);

        setOrderForm({
            dealerId: isDealer
                ? String(
                    loggedInUser?.dealerId || ""
                )
                : "",
            status: "PENDING",
            orderDate: new Date()
                .toISOString()
                .split("T")[0],
        });

        setError("");
    };

    /*
     * =========================================================
     * CLOSE VIEW MODAL
     * =========================================================
     */
    const closeViewModal = () => {
        setShowViewModal(false);
        setSelectedOrder(null);
    };

    /*
     * =========================================================
     * FORM CHANGE
     * =========================================================
     */
    const handleChange = (e) => {
        const {
            name,
            value,
        } = e.target;

        setOrderForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    /*
     * =========================================================
     * CREATE / UPDATE
     * =========================================================
     */
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");

            /*
             * =================================================
             * CREATE
             * =================================================
             */
            if (!editingOrder) {
                const dealerId = isDealer
                    ? loggedInUser?.dealerId
                    : orderForm.dealerId;

                if (!dealerId) {
                    setError(
                        isDealer
                            ? "Your user account is not linked to a dealer account. Please contact the administrator."
                            : "Please select a dealer."
                    );

                    return;
                }

                /*
                 * New orders ALWAYS start as PENDING.
                 *
                 * This matches the intended workflow:
                 *
                 * Dealer/Admin/Salesperson
                 *          ↓
                 *      Create Order
                 *          ↓
                 *       PENDING
                 */
                const payload = {
                    dealerId: Number(
                        dealerId
                    ),
                    status: "PENDING",
                    orderDate:
                    orderForm.orderDate,
                };

                await orderApi.create(
                    payload
                );
            }

            /*
             * =================================================
             * UPDATE
             * =================================================
             */
            else {
                if (
                    !canEditOrder(
                        editingOrder
                    )
                ) {
                    setError(
                        "You are not allowed to edit this order."
                    );
                    return;
                }

                const currentStatus =
                    editingOrder.status;

                const newStatus =
                    orderForm.status;

                /*
                 * =================================================
                 * DEALER UPDATE
                 * =================================================
                 *
                 * Dealer is NEVER allowed to change status.
                 *
                 * Only update the order date.
                 */
                if (isDealer) {
                    const payload = {
                        dealerId: Number(
                            editingOrder.dealerId
                        ),
                        status:
                        currentStatus,
                        orderDate:
                        orderForm.orderDate,
                    };

                    await orderApi.update(
                        editingOrder.id,
                        payload
                    );
                }

                /*
                 * =================================================
                 * ADMIN / SALESPERSON UPDATE
                 * =================================================
                 */
                else if (
                    canChangeOrderStatus
                ) {
                    /*
                     * Status unchanged:
                     * update date/status using normal
                     * update endpoint.
                     */
                    if (
                        currentStatus ===
                        newStatus
                    ) {
                        const payload = {
                            dealerId: Number(
                                editingOrder.dealerId
                            ),
                            status:
                            currentStatus,
                            orderDate:
                            orderForm.orderDate,
                        };

                        await orderApi.update(
                            editingOrder.id,
                            payload
                        );
                    }

                    /*
                     * Status changed:
                     *
                     * 1. Update date
                     * 2. Update status through
                     *    /status endpoint
                     *
                     * Backend validates the transition.
                     */
                    else {
                        const payload = {
                            dealerId: Number(
                                editingOrder.dealerId
                            ),
                            status:
                            currentStatus,
                            orderDate:
                            orderForm.orderDate,
                        };

                        await orderApi.update(
                            editingOrder.id,
                            payload
                        );

                        await orderApi.updateStatus(
                            editingOrder.id,
                            newStatus
                        );
                    }
                }
            }

            closeModal();

            await loadOrders();
        } catch (err) {
            console.error(
                "Failed to save order:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.response?.data ||
                "Failed to save order."
            );
        } finally {
            setLoading(false);
        }
    };

    /*
     * =========================================================
     * DELETE
     * =========================================================
     */
    const handleDelete = async (order) => {
        if (!canDeleteOrder(order)) {
            alert(
                "You can only delete your own orders."
            );
            return;
        }

        const confirmed =
            window.confirm(
                `Are you sure you want to delete order #${order.id}?`
            );

        if (!confirmed) {
            return;
        }

        try {
            setLoading(true);
            setError("");

            await orderApi.remove(
                order.id
            );

            await loadOrders();
        } catch (err) {
            console.error(
                "Failed to delete order:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.response?.data ||
                "Failed to delete order."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">

            {/* =================================================
                HEADER
            ================================================== */}
            <div className="page-header">
                <div>
                    <h1
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                        }}
                    >
                        <ShoppingCart size={28} />
                        Orders
                    </h1>

                    <p>
                        Manage customer orders and
                        order information.
                    </p>
                </div>

                {canCreateOrder && (
                    <button
                        className="primary-button"
                        onClick={
                            handleAddOrder
                        }
                    >
                        <Plus size={18} />
                        Add Order
                    </button>
                )}
            </div>

            {/* =================================================
                ERROR
            ================================================== */}
            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {/* =================================================
                STATISTICS
            ================================================== */}
            <div className="stats-grid">

                <div className="stat-card">
                    <div className="stat-icon">
                        <ClipboardList
                            size={22}
                        />
                    </div>

                    <div>
                        <span>
                            Total Orders
                        </span>

                        <strong>
                            {orderStats.total}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Clock3
                            size={22}
                        />
                    </div>

                    <div>
                        <span>
                            Pending
                        </span>

                        <strong>
                            {orderStats.pending}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <CheckCircle2
                            size={22}
                        />
                    </div>

                    <div>
                        <span>
                            Confirmed
                        </span>

                        <strong>
                            {orderStats.confirmed}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <CheckCircle2
                            size={22}
                        />
                    </div>

                    <div>
                        <span>
                            Successful
                        </span>

                        <strong>
                            {orderStats.success}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <XCircle
                            size={22}
                        />
                    </div>

                    <div>
                        <span>
                            Cancelled
                        </span>

                        <strong>
                            {orderStats.cancelled}
                        </strong>
                    </div>
                </div>

            </div>

            {/* =================================================
                SEARCH
            ================================================== */}
            <div
                className="table-toolbar"
                style={{
                    marginBottom: "20px",
                }}
            >
                <div className="search-box">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search by order ID, dealer, status or date..."
                        value={
                            searchTerm
                        }
                        onChange={(e) =>
                            setSearchTerm(
                                e.target.value
                            )
                        }
                    />
                </div>

                <select
                    className="status-filter"
                    value={
                        statusFilter
                    }
                    onChange={(e) =>
                        setStatusFilter(
                            e.target.value
                        )
                    }
                >
                    <option value="ALL">
                        All Statuses
                    </option>

                    <option value="PENDING">
                        Pending
                    </option>

                    <option value="CONFIRMED">
                        Confirmed
                    </option>

                    <option value="SUCCESS">
                        Success
                    </option>

                    <option value="CANCELLED">
                        Cancelled
                    </option>
                </select>
            </div>

            {/* =================================================
                TABLE
            ================================================== */}
            <div className="table-card">

                {loading &&
                orders.length === 0 ? (
                    <div className="loading-state">
                        Loading orders...
                    </div>
                ) : filteredOrders.length ===
                0 ? (
                    <div className="empty-state">
                        <ShoppingCart
                            size={42}
                            strokeWidth={1.5}
                        />

                        <h3>
                            No orders found
                        </h3>

                        <p>
                            Try changing your
                            search or status
                            filter.
                        </p>
                    </div>
                ) : (
                    <div className="table-wrapper">

                        <table className="data-table">

                            <thead>
                            <tr>
                                <th>
                                    Order ID
                                </th>

                                <th>
                                    Dealer
                                </th>

                                <th>
                                    Order Date
                                </th>

                                <th>
                                    Status
                                </th>

                                <th>
                                    Total
                                </th>

                                <th>
                                    Actions
                                </th>
                            </tr>
                            </thead>

                            <tbody>

                            {filteredOrders.map(
                                (order) => (
                                    <tr
                                        key={
                                            order.id
                                        }
                                    >
                                        <td>
                                            <div className="primary-text">
                                                #
                                                {
                                                    order.id
                                                }
                                            </div>

                                            <div className="secondary-text">
                                                Order
                                            </div>
                                        </td>

                                        <td>
                                            <div className="primary-text">
                                                {
                                                    getDealerName(
                                                        order
                                                    )
                                                }
                                            </div>

                                            {order.dealerId && (
                                                <div className="secondary-text">
                                                    Dealer
                                                    ID:{" "}
                                                    {
                                                        order.dealerId
                                                    }
                                                </div>
                                            )}
                                        </td>

                                        <td>
                                            {
                                                order.orderDate ||
                                                "-"
                                            }
                                        </td>

                                        <td>
                                                <span
                                                    className={getStatusClass(
                                                        order.status
                                                    )}
                                                >
                                                    {
                                                        order.status ||
                                                        "-"
                                                    }
                                                </span>
                                        </td>

                                        <td>
                                            ₹
                                            {Number(
                                                order.totalAmount ||
                                                0
                                            ).toFixed(
                                                2
                                            )}
                                        </td>

                                        <td>
                                            <div className="action-buttons">

                                                {/* VIEW */}
                                                <button
                                                    type="button"
                                                    className="icon-button"
                                                    title="View Order"
                                                    onClick={() =>
                                                        handleViewOrder(
                                                            order
                                                        )
                                                    }
                                                >
                                                    <Eye
                                                        size={
                                                            17
                                                        }
                                                    />
                                                </button>

                                                {/* EDIT */}
                                                {canEditOrder(
                                                    order
                                                ) && (
                                                    <button
                                                        type="button"
                                                        className="icon-button"
                                                        title="Edit Order"
                                                        onClick={() =>
                                                            handleEditOrder(
                                                                order
                                                            )
                                                        }
                                                    >
                                                        <Pencil
                                                            size={
                                                                17
                                                            }
                                                        />
                                                    </button>
                                                )}

                                                {/* DELETE */}
                                                {canDeleteOrder(
                                                    order
                                                ) && (
                                                    <button
                                                        type="button"
                                                        className="icon-button danger"
                                                        title="Delete Order"
                                                        onClick={() =>
                                                            handleDelete(
                                                                order
                                                            )
                                                        }
                                                    >
                                                        <Trash2
                                                            size={
                                                                17
                                                            }
                                                        />
                                                    </button>
                                                )}

                                            </div>
                                        </td>
                                    </tr>
                                )
                            )}

                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* =================================================
                CREATE / EDIT MODAL
            ================================================== */}
            {showModal && (
                <div className="modal-overlay">

                    <div className="modal">

                        <div className="modal-header">

                            <div>
                                <h2>
                                    {editingOrder
                                        ? "Edit Order"
                                        : "Create New Order"}
                                </h2>

                                <p>
                                    {editingOrder
                                        ? `Update order #${editingOrder.id}`
                                        : "Enter the order details below."}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="close-btn"
                                onClick={
                                    closeModal
                                }
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <form
                            onSubmit={
                                handleSubmit
                            }
                        >

                            <div className="form-grid">

                                {/* =================================================
                                    DEALER
                                ================================================== */}
                                {isDealer ? (
                                    <div className="form-group full-width">

                                        <label>
                                            Dealer Account
                                        </label>

                                        <input
                                            type="text"
                                            value={
                                                loggedInUser?.dealerId
                                                    ? `${loggedInUser.username} - Dealer #${loggedInUser.dealerId}`
                                                    : "Dealer account not linked"
                                            }
                                            disabled
                                        />

                                        <small
                                            style={{
                                                color: "#64748b",
                                                fontSize: "12px",
                                            }}
                                        >
                                            Your order will
                                            automatically
                                            use your linked
                                            dealer account.
                                        </small>

                                    </div>
                                ) : (
                                    <div className="form-group">

                                        <label>
                                            Dealer
                                        </label>

                                        <select
                                            name="dealerId"
                                            value={
                                                orderForm.dealerId
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            required
                                            disabled={
                                                Boolean(
                                                    editingOrder
                                                )
                                            }
                                        >
                                            <option value="">
                                                Select Dealer
                                            </option>

                                            {dealers.map(
                                                (
                                                    dealer
                                                ) => (
                                                    <option
                                                        key={
                                                            dealer.id
                                                        }
                                                        value={
                                                            dealer.id
                                                        }
                                                    >
                                                        {
                                                            dealer.dealerName
                                                        }

                                                        {dealer.shopName
                                                            ? ` - ${dealer.shopName}`
                                                            : ""}
                                                    </option>
                                                )
                                            )}
                                        </select>

                                        {editingOrder && (
                                            <small
                                                style={{
                                                    color: "#64748b",
                                                    fontSize: "12px",
                                                }}
                                            >
                                                Dealer cannot
                                                be changed
                                                after an order
                                                is created.
                                            </small>
                                        )}

                                    </div>
                                )}

                                {/* =================================================
                                    ORDER DATE
                                ================================================== */}
                                <div className="form-group">

                                    <label>
                                        Order Date
                                    </label>

                                    <input
                                        type="date"
                                        name="orderDate"
                                        value={
                                            orderForm.orderDate
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        required
                                    />

                                </div>

                                {/* =================================================
                                    STATUS
                                ================================================== */}

                                {editingOrder &&
                                    canChangeOrderStatus && (
                                        <div className="form-group">

                                            <label>
                                                Order Status
                                            </label>

                                            <select
                                                name="status"
                                                value={
                                                    orderForm.status
                                                }
                                                onChange={
                                                    handleChange
                                                }
                                                required
                                            >
                                                {getAllowedNextStatuses(
                                                    editingOrder.status
                                                ).map(
                                                    (
                                                        status
                                                    ) => (
                                                        <option
                                                            key={
                                                                status
                                                            }
                                                            value={
                                                                status
                                                            }
                                                        >
                                                            {
                                                                status
                                                            }
                                                        </option>
                                                    )
                                                )}
                                            </select>

                                            <small
                                                style={{
                                                    color: "#64748b",
                                                    fontSize: "12px",
                                                }}
                                            >
                                                Only valid
                                                status
                                                transitions
                                                are available.
                                            </small>

                                        </div>
                                    )}

                                {/* =================================================
                                    DEALER STATUS INFORMATION
                                ================================================== */}

                                {editingOrder &&
                                    isDealer && (
                                        <div className="form-group">

                                            <label>
                                                Order Status
                                            </label>

                                            <input
                                                type="text"
                                                value={
                                                    editingOrder.status ||
                                                    "PENDING"
                                                }
                                                disabled
                                            />

                                            <small
                                                style={{
                                                    color: "#64748b",
                                                    fontSize: "12px",
                                                }}
                                            >
                                                Order status
                                                can only be
                                                changed by
                                                Admin or
                                                Salesperson.
                                            </small>

                                        </div>
                                    )}

                                {/* =================================================
                                    CREATE ORDER STATUS INFORMATION
                                ================================================== */}

                                {!editingOrder && (
                                    <div className="form-group">

                                        <label>
                                            Initial Status
                                        </label>

                                        <input
                                            type="text"
                                            value="PENDING"
                                            disabled
                                        />

                                        <small
                                            style={{
                                                color: "#64748b",
                                                fontSize: "12px",
                                            }}
                                        >
                                            New orders
                                            automatically
                                            start as
                                            PENDING.
                                        </small>

                                    </div>
                                )}

                                {/* =================================================
                                    ERROR
                                ================================================== */}

                                {error && (
                                    <div
                                        className="error-message"
                                        style={{
                                            gridColumn:
                                                "1 / -1",
                                            marginBottom: 0,
                                        }}
                                    >
                                        {
                                            error
                                        }
                                    </div>
                                )}

                                {/* =================================================
                                    ACTIONS
                                ================================================== */}

                                <div className="form-actions">

                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={
                                            closeModal
                                        }
                                        disabled={
                                            loading
                                        }
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="primary-button"
                                        disabled={
                                            loading
                                        }
                                    >
                                        {loading
                                            ? "Saving..."
                                            : editingOrder
                                                ? "Update Order"
                                                : "Create Order"}
                                    </button>

                                </div>

                            </div>

                        </form>

                    </div>

                </div>
            )}

            {/* =================================================
                VIEW MODAL
            ================================================== */}
            {showViewModal &&
                selectedOrder && (
                    <div className="modal-overlay">

                        <div className="modal details-modal">

                            <div className="modal-header">

                                <div>
                                    <h2>
                                        Order #
                                        {
                                            selectedOrder.id
                                        }
                                    </h2>

                                    <p>
                                        Order details
                                        and current
                                        status
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="close-btn"
                                    onClick={
                                        closeViewModal
                                    }
                                >
                                    <X size={20} />
                                </button>

                            </div>

                            <div className="details-grid">

                                <div>
                                    <span>
                                        Order ID
                                    </span>

                                    <strong>
                                        #
                                        {
                                            selectedOrder.id
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Dealer
                                    </span>

                                    <strong>
                                        {
                                            getDealerName(
                                                selectedOrder
                                            )
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Dealer ID
                                    </span>

                                    <strong>
                                        {
                                            selectedOrder.dealerId ||
                                            "-"
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Order Date
                                    </span>

                                    <strong>
                                        {
                                            selectedOrder.orderDate ||
                                            "-"
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Status
                                    </span>

                                    <strong>
                                        <span
                                            className={getStatusClass(
                                                selectedOrder.status
                                            )}
                                        >
                                            {
                                                selectedOrder.status ||
                                                "-"
                                            }
                                        </span>
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Total Amount
                                    </span>

                                    <strong>
                                        ₹
                                        {Number(
                                            selectedOrder.totalAmount ||
                                            0
                                        ).toFixed(
                                            2
                                        )}
                                    </strong>
                                </div>

                            </div>

                            <div className="modal-actions">

                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={
                                        closeViewModal
                                    }
                                >
                                    Close
                                </button>

                            </div>

                        </div>

                    </div>
                )}

        </div>
    );
};

export default Orders;