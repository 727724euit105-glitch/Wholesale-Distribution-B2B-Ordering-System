import { useEffect, useMemo, useState } from "react";
import {
    Check,
    Eye,
    Plus,
    RefreshCw,
    Search,
    Trash2,
    X,
} from "lucide-react";

import returnApi from "../api/returnApi";
import orderApi from "../api/orderApi";
import productApi from "../api/productApi";
import { useAuth } from "../context/AuthContext";

const RETURN_STATUSES = [
    "REQUESTED",
    "APPROVED",
    "REJECTED",
    "COMPLETED",
];

const emptyForm = {
    orderId: "",
    productId: "",
    quantity: 1,
    reason: "",
};

const Returns = () => {
    // =========================================================
    // AUTH / ROLE
    // =========================================================

    const { user } = useAuth();

    const role = user?.role;

    const isDealer = role === "DEALER";

    // Dealer only
    const canCreateReturn = role === "DEALER";

    // Admin + Salesperson
    const canManageReturns =
        role === "ADMIN" ||
        role === "SALESPERSON";

    // Admin only
    const canDeleteReturn = role === "ADMIN";

    // =========================================================
    // STATE
    // =========================================================

    const [returns, setReturns] = useState([]);
    const [orders, setOrders] = useState([]);
    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const [showCreateModal, setShowCreateModal] =
        useState(false);

    const [showDetailsModal, setShowDetailsModal] =
        useState(false);

    const [selectedReturn, setSelectedReturn] =
        useState(null);

    const [returnForm, setReturnForm] =
        useState(emptyForm);

    // =========================================================
    // LOAD RETURNS
    // =========================================================

    const loadReturns = async () => {
        try {
            setLoading(true);
            setError("");

            const response =
                await returnApi.getAll();

            setReturns(
                Array.isArray(response)
                    ? response
                    : []
            );
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Failed to load returns."
            );
        } finally {
            setLoading(false);
        }
    };

    // =========================================================
    // LOAD ORDERS
    // =========================================================

    const loadOrders = async () => {
        try {
            const response =
                await orderApi.getAll(
                    0,
                    100,
                    "id",
                    "desc"
                );

            setOrders(
                response?.content || []
            );
        } catch (err) {
            console.error(
                "Failed to load orders:",
                err
            );
        }
    };

    // =========================================================
    // LOAD PRODUCTS
    // =========================================================

    const loadProducts = async () => {
        try {
            const response =
                await productApi.getAll(
                    0,
                    100,
                    "id",
                    "asc"
                );

            setProducts(
                response?.content || []
            );
        } catch (err) {
            console.error(
                "Failed to load products:",
                err
            );
        }
    };

    // =========================================================
    // INITIAL LOAD
    // =========================================================

    useEffect(() => {
        loadReturns();
        loadOrders();
        loadProducts();
    }, []);

    // =========================================================
    // FILTER RETURNS
    // =========================================================

    const filteredReturns = useMemo(() => {
        const keyword =
            searchTerm
                .trim()
                .toLowerCase();

        return returns.filter((item) => {
            const matchesSearch =
                !keyword ||
                String(item.id)
                    .toLowerCase()
                    .includes(keyword) ||
                String(item.orderId)
                    .toLowerCase()
                    .includes(keyword) ||
                String(item.productName || "")
                    .toLowerCase()
                    .includes(keyword) ||
                String(item.reason || "")
                    .toLowerCase()
                    .includes(keyword) ||
                String(item.status || "")
                    .toLowerCase()
                    .includes(keyword);

            const matchesStatus =
                !statusFilter ||
                item.status === statusFilter;

            return (
                matchesSearch &&
                matchesStatus
            );
        });
    }, [
        returns,
        searchTerm,
        statusFilter,
    ]);

    // =========================================================
    // FORM CHANGE
    // =========================================================

    const handleFormChange = (event) => {
        const {
            name,
            value,
        } = event.target;

        setReturnForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        // Clear old validation error
        if (error) {
            setError("");
        }
    };

    // =========================================================
    // OPEN CREATE MODAL
    // =========================================================

    const openCreateModal = () => {
        if (!canCreateReturn) {
            return;
        }

        setError("");
        setSuccess("");

        setReturnForm({
            ...emptyForm,
        });

        setShowCreateModal(true);
    };

    // =========================================================
    // CREATE RETURN
    // =========================================================

    const createReturn = async (event) => {
        event.preventDefault();

        if (!canCreateReturn) {
            setError(
                "You do not have permission to create a return."
            );
            return;
        }

        if (!returnForm.orderId) {
            setError(
                "Please select an order."
            );
            return;
        }

        if (!returnForm.productId) {
            setError(
                "Please select a product."
            );
            return;
        }

        if (
            !returnForm.quantity ||
            Number(returnForm.quantity) <= 0
        ) {
            setError(
                "Quantity must be greater than 0."
            );
            return;
        }

        if (!returnForm.reason.trim()) {
            setError(
                "Please enter a return reason."
            );
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await returnApi.create({
                orderId:
                    Number(
                        returnForm.orderId
                    ),

                productId:
                    Number(
                        returnForm.productId
                    ),

                quantity:
                    Number(
                        returnForm.quantity
                    ),

                reason:
                    returnForm.reason.trim(),
            });

            setSuccess(
                "Return request created successfully."
            );

            setReturnForm({
                ...emptyForm,
            });

            setShowCreateModal(false);

            await loadReturns();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Failed to create return request."
            );
        } finally {
            setSaving(false);
        }
    };

    // =========================================================
    // VIEW DETAILS
    // =========================================================

    const openDetails = (returnItem) => {
        setSelectedReturn(returnItem);
        setShowDetailsModal(true);
    };

    // =========================================================
    // CLOSE DETAILS
    // =========================================================

    const closeDetails = () => {
        setShowDetailsModal(false);
        setSelectedReturn(null);
    };

    // =========================================================
    // UPDATE RETURN STATUS
    // ADMIN + SALESPERSON
    // =========================================================

    const updateReturnStatus = async (
        action,
        id
    ) => {
        if (!canManageReturns) {
            setError(
                "You do not have permission to manage return status."
            );
            return;
        }

        const actionLabels = {
            approve: "approve",
            reject: "reject",
            complete: "complete",
        };

        const actionLabel =
            actionLabels[action];

        if (!actionLabel) {
            return;
        }

        const confirmed =
            window.confirm(
                `Are you sure you want to ${actionLabel} return #${id}?`
            );

        if (!confirmed) {
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            let updated;

            if (action === "approve") {
                updated =
                    await returnApi.approve(id);
            } else if (action === "reject") {
                updated =
                    await returnApi.reject(id);
            } else if (action === "complete") {
                updated =
                    await returnApi.complete(id);
            }

            if (updated) {
                setSelectedReturn(updated);
            }

            setSuccess(
                `Return #${id} ${actionLabel}d successfully.`
            );

            await loadReturns();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                `Failed to ${actionLabel} return.`
            );
        } finally {
            setSaving(false);
        }
    };

    // =========================================================
    // DELETE RETURN
    // ADMIN ONLY
    // =========================================================

    const deleteReturn = async (id) => {
        if (!canDeleteReturn) {
            setError(
                "You do not have permission to delete returns."
            );
            return;
        }

        const confirmed =
            window.confirm(
                `Are you sure you want to delete return #${id}? This action cannot be undone.`
            );

        if (!confirmed) {
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await returnApi.remove(id);

            setSuccess(
                `Return #${id} deleted successfully.`
            );

            // If details modal is open for the deleted return
            if (
                selectedReturn?.id === id
            ) {
                closeDetails();
            }

            await loadReturns();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Failed to delete return."
            );
        } finally {
            setSaving(false);
        }
    };

    // =========================================================
    // FORMAT DATE
    // =========================================================

    const formatDate = (date) => {
        if (!date) {
            return "-";
        }

        try {
            return new Date(
                date
            ).toLocaleString("en-IN");
        } catch {
            return date;
        }
    };

    // =========================================================
    // STATUS CLASS
    // =========================================================

    const getStatusClass = (status) => {
        switch (status) {
            case "APPROVED":
                return "status-badge status-confirmed";

            case "COMPLETED":
                return "status-badge status-completed";

            case "REJECTED":
                return "status-badge status-cancelled";

            default:
                return "status-badge status-pending";
        }
    };

    // =========================================================
    // STATISTICS
    // =========================================================

    const requestedCount =
        returns.filter(
            (item) =>
                item.status ===
                "REQUESTED"
        ).length;

    const approvedCount =
        returns.filter(
            (item) =>
                item.status ===
                "APPROVED"
        ).length;

    const completedCount =
        returns.filter(
            (item) =>
                item.status ===
                "COMPLETED"
        ).length;

    const rejectedCount =
        returns.filter(
            (item) =>
                item.status ===
                "REJECTED"
        ).length;

    // =========================================================
    // UI
    // =========================================================

    return (
        <div className="orders-page">

            {/* =================================================
                PAGE HEADER
            ================================================= */}

            <div className="page-header">

                <div>
                    <h1>Returns</h1>

                    <p>
                        Manage return requests,
                        approvals and completed
                        returns.
                    </p>
                </div>

                <div className="page-header-actions">

                    <button
                        type="button"
                        className="secondary-btn"
                        onClick={loadReturns}
                        disabled={loading}
                    >
                        <RefreshCw
                            size={17}
                        />
                        Refresh
                    </button>

                    {/* =========================================
                        CREATE RETURN
                        DEALER ONLY
                    ========================================= */}

                    {canCreateReturn && (
                        <button
                            type="button"
                            className="primary-btn"
                            onClick={
                                openCreateModal
                            }
                        >
                            <Plus
                                size={18}
                            />
                            Create Return
                        </button>
                    )}

                </div>

            </div>

            {/* =================================================
                ROLE INFORMATION
            ================================================= */}

            {isDealer && (
                <div
                    className="alert"
                    style={{
                        marginBottom:
                            "16px",
                    }}
                >
                    You can create return
                    requests. Return approval,
                    rejection and completion are
                    handled by Admin or
                    Salesperson.
                </div>
            )}

            {canManageReturns && (
                <div
                    className="alert"
                    style={{
                        marginBottom:
                            "16px",
                    }}
                >
                    You can approve, reject and
                    complete return requests.
                    Only Admin can delete returns.
                </div>
            )}

            {canDeleteReturn && (
                <div
                    className="alert"
                    style={{
                        marginBottom:
                            "16px",
                    }}
                >
                    Admin access: you can approve,
                    reject, complete and delete
                    returns.
                </div>
            )}

            {/* =================================================
                ALERTS
            ================================================= */}

            {error && (
                <div className="alert error-alert">

                    {error}

                    <button
                        type="button"
                        onClick={() =>
                            setError("")
                        }
                    >
                        <X size={16} />
                    </button>

                </div>
            )}

            {success && (
                <div className="alert success-alert">

                    {success}

                    <button
                        type="button"
                        onClick={() =>
                            setSuccess("")
                        }
                    >
                        <X size={16} />
                    </button>

                </div>
            )}

            {/* =================================================
                STAT CARDS
            ================================================= */}

            <div className="stats-grid">

                <div className="stat-card">
                    <div>
                        <span>
                            Total Returns
                        </span>

                        <strong>
                            {returns.length}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div>
                        <span>
                            Requested
                        </span>

                        <strong>
                            {requestedCount}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div>
                        <span>
                            Approved
                        </span>

                        <strong>
                            {approvedCount}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div>
                        <span>
                            Completed
                        </span>

                        <strong>
                            {completedCount}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div>
                        <span>
                            Rejected
                        </span>

                        <strong>
                            {rejectedCount}
                        </strong>
                    </div>
                </div>

            </div>

            {/* =================================================
                CONTENT
            ================================================= */}

            <div className="content-card">

                <div className="table-toolbar">

                    <div className="search-box">

                        <Search
                            size={18}
                        />

                        <input
                            type="text"
                            placeholder="Search return, order, product or reason..."
                            value={
                                searchTerm
                            }
                            onChange={(
                                event
                            ) =>
                                setSearchTerm(
                                    event
                                        .target
                                        .value
                                )
                            }
                        />

                    </div>

                    <select
                        className="status-filter"
                        value={
                            statusFilter
                        }
                        onChange={(
                            event
                        ) =>
                            setStatusFilter(
                                event
                                    .target
                                    .value
                            )
                        }
                    >
                        <option value="">
                            All Statuses
                        </option>

                        {RETURN_STATUSES.map(
                            (status) => (
                                <option
                                    key={
                                        status
                                    }
                                    value={
                                        status
                                    }
                                >
                                    {status}
                                </option>
                            )
                        )}
                    </select>

                </div>

                {/* =================================================
                    TABLE
                ================================================= */}

                {loading ? (
                    <div className="empty-state">
                        Loading returns...
                    </div>
                ) : filteredReturns.length ===
                0 ? (
                    <div className="empty-state">

                        <h3>
                            No returns found
                        </h3>

                        <p>
                            {isDealer
                                ? "Create a return request to get started."
                                : "No return requests are currently available."}
                        </p>

                    </div>
                ) : (
                    <div className="table-wrapper">

                        <table className="data-table">

                            <thead>
                            <tr>

                                <th>
                                    ID
                                </th>

                                <th>
                                    Order
                                </th>

                                <th>
                                    Product
                                </th>

                                <th>
                                    Quantity
                                </th>

                                <th>
                                    Reason
                                </th>

                                <th>
                                    Status
                                </th>

                                <th>
                                    Return Date
                                </th>

                                <th>
                                    Actions
                                </th>

                            </tr>
                            </thead>

                            <tbody>

                            {filteredReturns.map(
                                (
                                    item
                                ) => (
                                    <tr
                                        key={
                                            item.id
                                        }
                                    >

                                        <td>
                                            <strong>
                                                #
                                                {
                                                    item.id
                                                }
                                            </strong>
                                        </td>

                                        <td>
                                            <strong>
                                                #
                                                {
                                                    item.orderId
                                                }
                                            </strong>
                                        </td>

                                        <td>
                                            {
                                                item.productName ||
                                                "-"
                                            }
                                        </td>

                                        <td>
                                            {
                                                item.quantity
                                            }
                                        </td>

                                        <td>
                                            {
                                                item.reason ||
                                                "-"
                                            }
                                        </td>

                                        <td>

                                                <span
                                                    className={getStatusClass(
                                                        item.status
                                                    )}
                                                >
                                                    {
                                                        item.status
                                                    }
                                                </span>

                                        </td>

                                        <td>
                                            {formatDate(
                                                item.returnDate
                                            )}
                                        </td>

                                        <td>

                                            <div className="action-buttons">

                                                {/* =================================
                                                        VIEW
                                                        ALL ROLES
                                                    ================================= */}

                                                <button
                                                    type="button"
                                                    className="icon-btn"
                                                    title="View return"
                                                    onClick={() =>
                                                        openDetails(
                                                            item
                                                        )
                                                    }
                                                >
                                                    <Eye
                                                        size={
                                                            17
                                                        }
                                                    />
                                                </button>

                                                {/* =================================
                                                        APPROVE / REJECT
                                                        ADMIN + SALESPERSON
                                                    ================================= */}

                                                {canManageReturns &&
                                                    item.status ===
                                                    "REQUESTED" && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                className="icon-btn"
                                                                title="Approve return"
                                                                onClick={() =>
                                                                    updateReturnStatus(
                                                                        "approve",
                                                                        item.id
                                                                    )
                                                                }
                                                                disabled={
                                                                    saving
                                                                }
                                                            >
                                                                <Check
                                                                    size={
                                                                        17
                                                                    }
                                                                />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="icon-btn danger"
                                                                title="Reject return"
                                                                onClick={() =>
                                                                    updateReturnStatus(
                                                                        "reject",
                                                                        item.id
                                                                    )
                                                                }
                                                                disabled={
                                                                    saving
                                                                }
                                                            >
                                                                <X
                                                                    size={
                                                                        17
                                                                    }
                                                                />
                                                            </button>
                                                        </>
                                                    )}

                                                {/* =================================
                                                        COMPLETE
                                                        ADMIN + SALESPERSON
                                                    ================================= */}

                                                {canManageReturns &&
                                                    item.status ===
                                                    "APPROVED" && (
                                                        <button
                                                            type="button"
                                                            className="icon-btn"
                                                            title="Complete return"
                                                            onClick={() =>
                                                                updateReturnStatus(
                                                                    "complete",
                                                                    item.id
                                                                )
                                                            }
                                                            disabled={
                                                                saving
                                                            }
                                                        >
                                                            <Check
                                                                size={
                                                                    17
                                                                }
                                                            />
                                                        </button>
                                                    )}

                                                {/* =================================
                                                        DELETE
                                                        ADMIN ONLY
                                                    ================================= */}

                                                {canDeleteReturn && (
                                                    <button
                                                        type="button"
                                                        className="icon-btn danger"
                                                        title="Delete return"
                                                        onClick={() =>
                                                            deleteReturn(
                                                                item.id
                                                            )
                                                        }
                                                        disabled={
                                                            saving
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
                CREATE RETURN MODAL
                DEALER ONLY
            ================================================= */}

            {canCreateReturn &&
                showCreateModal && (
                    <div className="modal-overlay">

                        <div className="modal">

                            <div className="modal-header">

                                <div>

                                    <h2>
                                        Create Return
                                    </h2>

                                    <p>
                                        Create a new
                                        return request.
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    className="modal-close"
                                    onClick={() =>
                                        setShowCreateModal(
                                            false
                                        )
                                    }
                                >
                                    <X
                                        size={20}
                                    />
                                </button>

                            </div>

                            <form
                                onSubmit={
                                    createReturn
                                }
                            >

                                <div className="form-grid">

                                    {/* ORDER */}

                                    <div className="form-group">

                                        <label>
                                            Order
                                        </label>

                                        <select
                                            name="orderId"
                                            value={
                                                returnForm.orderId
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                            required
                                        >

                                            <option value="">
                                                Select order
                                            </option>

                                            {orders.map(
                                                (
                                                    order
                                                ) => (
                                                    <option
                                                        key={
                                                            order.id
                                                        }
                                                        value={
                                                            order.id
                                                        }
                                                    >
                                                        Order #
                                                        {
                                                            order.id
                                                        }
                                                        {" - "}
                                                        {
                                                            order.dealerName ||
                                                            "Dealer"
                                                        }
                                                    </option>
                                                )
                                            )}

                                        </select>

                                    </div>

                                    {/* PRODUCT */}

                                    <div className="form-group">

                                        <label>
                                            Product
                                        </label>

                                        <select
                                            name="productId"
                                            value={
                                                returnForm.productId
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                            required
                                        >

                                            <option value="">
                                                Select product
                                            </option>

                                            {products.map(
                                                (
                                                    product
                                                ) => (
                                                    <option
                                                        key={
                                                            product.id
                                                        }
                                                        value={
                                                            product.id
                                                        }
                                                    >
                                                        {
                                                            product.productName
                                                        }
                                                    </option>
                                                )
                                            )}

                                        </select>

                                    </div>

                                    {/* QUANTITY */}

                                    <div className="form-group">

                                        <label>
                                            Quantity
                                        </label>

                                        <input
                                            type="number"
                                            name="quantity"
                                            min="1"
                                            value={
                                                returnForm.quantity
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                            required
                                        />

                                    </div>

                                    {/* REASON */}

                                    <div className="form-group form-group-full">

                                        <label>
                                            Reason
                                        </label>

                                        <textarea
                                            name="reason"
                                            value={
                                                returnForm.reason
                                            }
                                            onChange={
                                                handleFormChange
                                            }
                                            placeholder="Enter reason for return..."
                                            rows="4"
                                            required
                                        />

                                    </div>

                                </div>

                                <div className="modal-footer">

                                    <button
                                        type="button"
                                        className="secondary-btn"
                                        onClick={() =>
                                            setShowCreateModal(
                                                false
                                            )
                                        }
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="primary-btn"
                                        disabled={
                                            saving
                                        }
                                    >
                                        {saving
                                            ? "Creating..."
                                            : "Create Return"}
                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>
                )}

            {/* =================================================
                DETAILS MODAL
            ================================================= */}

            {showDetailsModal &&
                selectedReturn && (
                    <div className="modal-overlay">

                        <div className="modal">

                            <div className="modal-header">

                                <div>

                                    <h2>
                                        Return #
                                        {
                                            selectedReturn.id
                                        }
                                    </h2>

                                    <p>
                                        Order #
                                        {
                                            selectedReturn.orderId
                                        }
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    className="modal-close"
                                    onClick={
                                        closeDetails
                                    }
                                >
                                    <X
                                        size={20}
                                    />
                                </button>

                            </div>

                            <div className="form-grid">

                                <div className="form-group">

                                    <label>
                                        Order ID
                                    </label>

                                    <input
                                        value={
                                            selectedReturn.orderId ??
                                            ""
                                        }
                                        readOnly
                                    />

                                </div>

                                <div className="form-group">

                                    <label>
                                        Product
                                    </label>

                                    <input
                                        value={
                                            selectedReturn.productName ||
                                            ""
                                        }
                                        readOnly
                                    />

                                </div>

                                <div className="form-group">

                                    <label>
                                        Quantity
                                    </label>

                                    <input
                                        value={
                                            selectedReturn.quantity ??
                                            ""
                                        }
                                        readOnly
                                    />

                                </div>

                                <div className="form-group">

                                    <label>
                                        Status
                                    </label>

                                    <input
                                        value={
                                            selectedReturn.status ||
                                            ""
                                        }
                                        readOnly
                                    />

                                </div>

                                <div className="form-group form-group-full">

                                    <label>
                                        Reason
                                    </label>

                                    <textarea
                                        value={
                                            selectedReturn.reason ||
                                            ""
                                        }
                                        readOnly
                                        rows="4"
                                    />

                                </div>

                                <div className="form-group form-group-full">

                                    <label>
                                        Return Date
                                    </label>

                                    <input
                                        value={formatDate(
                                            selectedReturn.returnDate
                                        )}
                                        readOnly
                                    />

                                </div>

                            </div>

                            {/* =================================================
                                DETAILS ACTIONS
                            ================================================= */}

                            <div className="modal-footer">

                                {/* =============================================
                                    ADMIN + SALESPERSON
                                    APPROVE / REJECT
                                ============================================= */}

                                {canManageReturns &&
                                    selectedReturn.status ===
                                    "REQUESTED" && (
                                        <>
                                            <button
                                                type="button"
                                                className="secondary-btn"
                                                onClick={() =>
                                                    updateReturnStatus(
                                                        "reject",
                                                        selectedReturn.id
                                                    )
                                                }
                                                disabled={
                                                    saving
                                                }
                                            >
                                                Reject
                                            </button>

                                            <button
                                                type="button"
                                                className="primary-btn"
                                                onClick={() =>
                                                    updateReturnStatus(
                                                        "approve",
                                                        selectedReturn.id
                                                    )
                                                }
                                                disabled={
                                                    saving
                                                }
                                            >
                                                Approve
                                            </button>
                                        </>
                                    )}

                                {/* =============================================
                                    ADMIN + SALESPERSON
                                    COMPLETE
                                ============================================= */}

                                {canManageReturns &&
                                    selectedReturn.status ===
                                    "APPROVED" && (
                                        <button
                                            type="button"
                                            className="primary-btn"
                                            onClick={() =>
                                                updateReturnStatus(
                                                    "complete",
                                                    selectedReturn.id
                                                )
                                            }
                                            disabled={
                                                saving
                                            }
                                        >
                                            Complete Return
                                        </button>
                                    )}

                                {/* =============================================
                                    ADMIN ONLY
                                    DELETE
                                ============================================= */}

                                {canDeleteReturn && (
                                    <button
                                        type="button"
                                        className="secondary-btn"
                                        onClick={() =>
                                            deleteReturn(
                                                selectedReturn.id
                                            )
                                        }
                                        disabled={
                                            saving
                                        }
                                    >
                                        <Trash2
                                            size={17}
                                        />
                                        Delete Return
                                    </button>
                                )}

                                {/* =============================================
                                    CLOSE
                                ============================================= */}

                                <button
                                    type="button"
                                    className="secondary-btn"
                                    onClick={
                                        closeDetails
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

export default Returns;