import { useEffect, useMemo, useState } from "react";
import {
    Activity,
    Eye,
    Pencil,
    Plus,
    Search,
    Trash2,
    Users,
    X,
} from "lucide-react";

import salespersonApi from "../api/salespersonApi";

const EMPTY_FORM = {
    name: "",
    mobile: "",
    email: "",
    active: true,
};

const Salespersons = () => {
    const [salespersons, setSalespersons] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [showFormModal, setShowFormModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showDashboardModal, setShowDashboardModal] = useState(false);
    const [showDealersModal, setShowDealersModal] = useState(false);
    const [showTripDashboardModal, setShowTripDashboardModal] =
        useState(false);

    const [editingId, setEditingId] = useState(null);
    const [selectedSalesperson, setSelectedSalesperson] = useState(null);

    const [dashboard, setDashboard] = useState(null);
    const [assignedDealers, setAssignedDealers] = useState([]);
    const [tripDashboard, setTripDashboard] = useState(null);

    const [formData, setFormData] = useState(EMPTY_FORM);
    const [submitting, setSubmitting] = useState(false);

    // =========================
    // LOAD SALESPERSONS
    // =========================

    const loadSalespersons = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await salespersonApi.getAll();

            setSalespersons(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to load salespersons:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load salespersons."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSalespersons();
    }, []);

    // =========================
    // FILTER
    // =========================

    const filteredSalespersons = useMemo(() => {
        const keyword = searchTerm.toLowerCase().trim();

        return salespersons.filter((salesperson) => {
            const matchesSearch =
                !keyword ||
                salesperson.name
                    ?.toLowerCase()
                    .includes(keyword) ||
                salesperson.mobile
                    ?.toLowerCase()
                    .includes(keyword) ||
                salesperson.email
                    ?.toLowerCase()
                    .includes(keyword);

            const matchesStatus =
                statusFilter === "ALL" ||
                (statusFilter === "ACTIVE" &&
                    salesperson.active === true) ||
                (statusFilter === "INACTIVE" &&
                    salesperson.active === false);

            return matchesSearch && matchesStatus;
        });
    }, [salespersons, searchTerm, statusFilter]);

    // =========================
    // STATS
    // =========================

    const activeCount = salespersons.filter(
        (salesperson) => salesperson.active === true
    ).length;

    const inactiveCount = salespersons.filter(
        (salesperson) => salesperson.active === false
    ).length;

    // =========================
    // FORM
    // =========================

    const openCreateModal = () => {
        setEditingId(null);
        setFormData({ ...EMPTY_FORM });
        setShowFormModal(true);
    };

    const openEditModal = (salesperson) => {
        setEditingId(salesperson.id);

        setFormData({
            name: salesperson.name || "",
            mobile: salesperson.mobile || "",
            email: salesperson.email || "",
            active:
                salesperson.active !== undefined
                    ? salesperson.active
                    : true,
        });

        setShowFormModal(true);
    };

    const closeFormModal = () => {
        if (!submitting) {
            setShowFormModal(false);
        }
    };

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const name = formData.name.trim();
        const mobile = formData.mobile.trim();
        const email = formData.email.trim();

        if (!name) {
            alert("Salesperson name is required.");
            return;
        }

        if (!/^[0-9]{10}$/.test(mobile)) {
            alert("Mobile number must contain exactly 10 digits.");
            return;
        }

        if (
            email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {
            alert("Please enter a valid email address.");
            return;
        }

        try {
            setSubmitting(true);

            const payload = {
                name,
                mobile,
                email: email || null,
                active: formData.active,
            };

            if (editingId !== null) {
                await salespersonApi.update(
                    editingId,
                    payload
                );

                alert("Salesperson updated successfully.");
            } else {
                await salespersonApi.create(payload);

                alert("Salesperson created successfully.");
            }

            setShowFormModal(false);
            setEditingId(null);
            setFormData({ ...EMPTY_FORM });

            await loadSalespersons();
        } catch (err) {
            console.error("Failed to save salesperson:", err);

            alert(
                err.response?.data?.message ||
                "Failed to save salesperson."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // =========================
    // DELETE
    // =========================

    const handleDelete = async (salesperson) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${salesperson.name}?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await salespersonApi.remove(salesperson.id);

            alert("Salesperson deleted successfully.");

            await loadSalespersons();
        } catch (err) {
            console.error("Failed to delete salesperson:", err);

            alert(
                err.response?.data?.message ||
                "Failed to delete salesperson."
            );
        }
    };

    // =========================
    // STATUS
    // =========================

    const handleToggleStatus = async (salesperson) => {
        const newStatus = !salesperson.active;

        try {
            await salespersonApi.updateStatus(
                salesperson.id,
                newStatus
            );

            await loadSalespersons();
        } catch (err) {
            console.error("Failed to update status:", err);

            alert(
                err.response?.data?.message ||
                "Failed to update salesperson status."
            );
        }
    };

    // =========================
    // DETAILS
    // =========================

    const handleViewDetails = async (id) => {
        try {
            const data = await salespersonApi.getById(id);

            setSelectedSalesperson(data);
            setShowDetailsModal(true);
        } catch (err) {
            console.error(
                "Failed to load salesperson details:",
                err
            );

            alert(
                err.response?.data?.message ||
                "Failed to load salesperson details."
            );
        }
    };

    // =========================
    // DASHBOARD
    // =========================

    const handleViewDashboard = async (id) => {
        try {
            const data =
                await salespersonApi.getDashboard(id);

            setDashboard(data);
            setShowDashboardModal(true);
        } catch (err) {
            console.error(
                "Failed to load salesperson dashboard:",
                err
            );

            alert(
                err.response?.data?.message ||
                "Failed to load salesperson dashboard."
            );
        }
    };

    // =========================
    // ASSIGNED DEALERS
    // =========================

    const handleViewDealers = async (salesperson) => {
        try {
            const data =
                await salespersonApi.getAssignedDealers(
                    salesperson.id
                );

            setSelectedSalesperson(salesperson);
            setAssignedDealers(
                Array.isArray(data) ? data : []
            );
            setShowDealersModal(true);
        } catch (err) {
            console.error(
                "Failed to load assigned dealers:",
                err
            );

            alert(
                err.response?.data?.message ||
                "Failed to load assigned dealers."
            );
        }
    };

    // =========================
    // TRIP DASHBOARD
    // =========================

    const handleViewTripDashboard = async (id) => {
        try {
            const data =
                await salespersonApi.getTripDashboard(id);

            setTripDashboard(data);
            setShowTripDashboardModal(true);
        } catch (err) {
            console.error(
                "Failed to load trip dashboard:",
                err
            );

            alert(
                err.response?.data?.message ||
                "Failed to load trip dashboard."
            );
        }
    };

    // =========================
    // LOADING
    // =========================

    if (loading) {
        return (
            <div className="page-container">
                <div className="page-header">
                    <div>
                        <h1>Salespersons</h1>
                        <p>
                            Manage salespersons and their
                            dealer assignments
                        </p>
                    </div>
                </div>

                <div className="content-card">
                    <p>Loading salespersons...</p>
                </div>
            </div>
        );
    }

    // =========================
    // PAGE
    // =========================

    return (
        <div className="page-container">
            {/* ================= HEADER ================= */}

            <div className="page-header">
                <div>
                    <h1>Salespersons</h1>

                    <p>
                        Manage salespersons and their dealer
                        assignments
                    </p>
                </div>

                <button
                    type="button"
                    className="primary-btn"
                    onClick={openCreateModal}
                >
                    <Plus size={18} />
                    Add Salesperson
                </button>
            </div>

            {/* ================= ERROR ================= */}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {/* ================= STATS ================= */}

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">
                        <Users size={20} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Total Salespersons
                        </div>

                        <div className="stat-value">
                            {salespersons.length}
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Activity size={20} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Active
                        </div>

                        <div className="stat-value">
                            {activeCount}
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Users size={20} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Inactive
                        </div>

                        <div className="stat-value">
                            {inactiveCount}
                        </div>
                    </div>
                </div>
            </div>

            {/* ================= TABLE ================= */}

            <div className="content-card">
                <div className="table-toolbar">
                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search name, mobile or email..."
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(
                                    event.target.value
                                )
                            }
                        />
                    </div>

                    <select
                        className="status-filter"
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(
                                event.target.value
                            )
                        }
                    >
                        <option value="ALL">
                            All Status
                        </option>

                        <option value="ACTIVE">
                            Active
                        </option>

                        <option value="INACTIVE">
                            Inactive
                        </option>
                    </select>
                </div>

                {filteredSalespersons.length === 0 ? (
                    <div className="empty-state">
                        <Users size={40} />

                        <h3>
                            No salespersons found
                        </h3>

                        <p>
                            Add a salesperson or change the
                            search/filter.
                        </p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Mobile</th>
                                <th>Email</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredSalespersons.map(
                                (salesperson) => (
                                    <tr
                                        key={
                                            salesperson.id
                                        }
                                    >
                                        <td>
                                            #
                                            {
                                                salesperson.id
                                            }
                                        </td>

                                        <td>
                                            <strong>
                                                {
                                                    salesperson.name
                                                }
                                            </strong>
                                        </td>

                                        <td>
                                            {
                                                salesperson.mobile
                                            }
                                        </td>

                                        <td>
                                            {
                                                salesperson.email ||
                                                "-"
                                            }
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className={
                                                    salesperson.active
                                                        ? "status-badge status-completed"
                                                        : "status-badge status-cancelled"
                                                }
                                                onClick={() =>
                                                    handleToggleStatus(
                                                        salesperson
                                                    )
                                                }
                                                title="Click to change status"
                                            >
                                                {salesperson.active
                                                    ? "ACTIVE"
                                                    : "INACTIVE"}
                                            </button>
                                        </td>

                                        <td>
                                            <div className="action-buttons">
                                                {/* View */}
                                                <button
                                                    type="button"
                                                    className="icon-btn"
                                                    title="View Details"
                                                    onClick={() =>
                                                        handleViewDetails(
                                                            salesperson.id
                                                        )
                                                    }
                                                >
                                                    <Eye
                                                        size={
                                                            17
                                                        }
                                                    />
                                                </button>

                                                {/* Dashboard */}
                                                <button
                                                    type="button"
                                                    className="icon-btn"
                                                    title="Dashboard"
                                                    onClick={() =>
                                                        handleViewDashboard(
                                                            salesperson.id
                                                        )
                                                    }
                                                >
                                                    <Activity
                                                        size={
                                                            17
                                                        }
                                                    />
                                                </button>

                                                {/* Dealers */}
                                                <button
                                                    type="button"
                                                    className="icon-btn"
                                                    title="Assigned Dealers"
                                                    onClick={() =>
                                                        handleViewDealers(
                                                            salesperson
                                                        )
                                                    }
                                                >
                                                    <Users
                                                        size={
                                                            17
                                                        }
                                                    />
                                                </button>

                                                {/* Trip Dashboard */}
                                                <button
                                                    type="button"
                                                    className="icon-btn"
                                                    title="Trip Dashboard"
                                                    onClick={() =>
                                                        handleViewTripDashboard(
                                                            salesperson.id
                                                        )
                                                    }
                                                >
                                                    🚚
                                                </button>

                                                {/* Edit */}
                                                <button
                                                    type="button"
                                                    className="icon-btn"
                                                    title="Edit"
                                                    onClick={() =>
                                                        openEditModal(
                                                            salesperson
                                                        )
                                                    }
                                                >
                                                    <Pencil
                                                        size={
                                                            17
                                                        }
                                                    />
                                                </button>

                                                {/* Delete */}
                                                <button
                                                    type="button"
                                                    className="icon-btn"
                                                    title="Delete"
                                                    onClick={() =>
                                                        handleDelete(
                                                            salesperson
                                                        )
                                                    }
                                                >
                                                    <Trash2
                                                        size={
                                                            17
                                                        }
                                                    />
                                                </button>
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

            {/* ===================================================== */}
            {/* CREATE / EDIT MODAL */}
            {/* ===================================================== */}

            {showFormModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <div>
                                <h2>
                                    {editingId !== null
                                        ? "Edit Salesperson"
                                        : "Add Salesperson"}
                                </h2>

                                <p>
                                    Enter salesperson details.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="modal-close"
                                onClick={closeFormModal}
                                disabled={submitting}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="salesperson-name">
                                    Name
                                </label>

                                <input
                                    id="salesperson-name"
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={
                                        handleInputChange
                                    }
                                    placeholder="Enter salesperson name"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="salesperson-mobile">
                                    Mobile
                                </label>

                                <input
                                    id="salesperson-mobile"
                                    type="text"
                                    name="mobile"
                                    value={formData.mobile}
                                    onChange={
                                        handleInputChange
                                    }
                                    placeholder="10 digit mobile number"
                                    maxLength={10}
                                    inputMode="numeric"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="salesperson-email">
                                    Email
                                </label>

                                <input
                                    id="salesperson-email"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={
                                        handleInputChange
                                    }
                                    placeholder="Enter email address"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="salesperson-active">
                                    Status
                                </label>

                                <select
                                    id="salesperson-active"
                                    name="active"
                                    value={
                                        formData.active
                                            ? "true"
                                            : "false"
                                    }
                                    onChange={(event) =>
                                        setFormData(
                                            (previous) => ({
                                                ...previous,
                                                active:
                                                    event
                                                        .target
                                                        .value ===
                                                    "true",
                                            })
                                        )
                                    }
                                >
                                    <option value="true">
                                        Active
                                    </option>

                                    <option value="false">
                                        Inactive
                                    </option>
                                </select>
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="secondary-btn"
                                    onClick={
                                        closeFormModal
                                    }
                                    disabled={submitting}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-btn"
                                    disabled={submitting}
                                >
                                    {submitting
                                        ? "Saving..."
                                        : editingId !== null
                                            ? "Update Salesperson"
                                            : "Create Salesperson"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ===================================================== */}
            {/* DETAILS MODAL */}
            {/* ===================================================== */}

            {showDetailsModal &&
                selectedSalesperson && (
                    <div className="modal-overlay">
                        <div className="modal">
                            <div className="modal-header">
                                <div>
                                    <h2>
                                        Salesperson Details
                                    </h2>

                                    <p>
                                        Salesperson #
                                        {
                                            selectedSalesperson.id
                                        }
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="modal-close"
                                    onClick={() =>
                                        setShowDetailsModal(
                                            false
                                        )
                                    }
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="details-grid">
                                <div className="detail-item">
                                    <span>
                                        Name
                                    </span>

                                    <strong>
                                        {
                                            selectedSalesperson.name
                                        }
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>
                                        Mobile
                                    </span>

                                    <strong>
                                        {
                                            selectedSalesperson.mobile
                                        }
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>
                                        Email
                                    </span>

                                    <strong>
                                        {
                                            selectedSalesperson.email ||
                                            "-"
                                        }
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>
                                        Status
                                    </span>

                                    <strong>
                                        {selectedSalesperson.active
                                            ? "ACTIVE"
                                            : "INACTIVE"}
                                    </strong>
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="secondary-btn"
                                    onClick={() =>
                                        setShowDetailsModal(
                                            false
                                        )
                                    }
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            {/* ===================================================== */}
            {/* SALES PERSON DASHBOARD */}
            {/* ===================================================== */}

            {showDashboardModal && dashboard && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <div>
                                <h2>
                                    Salesperson Dashboard
                                </h2>

                                <p>
                                    {
                                        dashboard.salespersonName
                                    }
                                </p>
                            </div>

                            <button
                                type="button"
                                className="modal-close"
                                onClick={() =>
                                    setShowDashboardModal(
                                        false
                                    )
                                }
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="details-grid">
                            <div className="detail-item">
                                <span>
                                    Salesperson ID
                                </span>

                                <strong>
                                    #
                                    {
                                        dashboard.salespersonId
                                    }
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>
                                    Name
                                </span>

                                <strong>
                                    {
                                        dashboard.salespersonName
                                    }
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>
                                    Mobile
                                </span>

                                <strong>
                                    {dashboard.mobile}
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>
                                    Status
                                </span>

                                <strong>
                                    {dashboard.active
                                        ? "ACTIVE"
                                        : "INACTIVE"}
                                </strong>
                            </div>

                            <div className="detail-item detail-item-full">
                                <span>
                                    Assigned Dealers
                                </span>

                                <strong>
                                    {dashboard.dealerCount ??
                                        0}
                                </strong>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="secondary-btn"
                                onClick={() =>
                                    setShowDashboardModal(
                                        false
                                    )
                                }
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ===================================================== */}
            {/* ASSIGNED DEALERS MODAL */}
            {/* ===================================================== */}

            {showDealersModal && (
                <div className="modal-overlay">
                    <div className="modal modal-large">
                        <div className="modal-header">
                            <div>
                                <h2>
                                    Assigned Dealers
                                </h2>

                                <p>
                                    {
                                        selectedSalesperson?.name
                                    }
                                </p>
                            </div>

                            <button
                                type="button"
                                className="modal-close"
                                onClick={() =>
                                    setShowDealersModal(
                                        false
                                    )
                                }
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {assignedDealers.length === 0 ? (
                            <div className="empty-state">
                                <Users size={36} />

                                <h3>
                                    No dealers assigned
                                </h3>

                                <p>
                                    This salesperson currently
                                    has no assigned dealers.
                                </p>
                            </div>
                        ) : (
                            <div className="table-container">
                                <table className="data-table">
                                    <thead>
                                    <tr>
                                        <th>
                                            ID
                                        </th>

                                        <th>
                                            Dealer
                                        </th>

                                        <th>
                                            Shop
                                        </th>

                                        <th>
                                            Mobile
                                        </th>

                                        <th>
                                            Email
                                        </th>
                                    </tr>
                                    </thead>

                                    <tbody>
                                    {assignedDealers.map(
                                        (dealer) => (
                                            <tr
                                                key={
                                                    dealer.id
                                                }
                                            >
                                                <td>
                                                    #
                                                    {
                                                        dealer.id
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        dealer.dealerName
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        dealer.shopName ||
                                                        "-"
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        dealer.mobile
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        dealer.email ||
                                                        "-"
                                                    }
                                                </td>
                                            </tr>
                                        )
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="secondary-btn"
                                onClick={() =>
                                    setShowDealersModal(
                                        false
                                    )
                                }
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ===================================================== */}
            {/* TRIP DASHBOARD MODAL */}
            {/* ===================================================== */}

            {showTripDashboardModal &&
                tripDashboard && (
                    <div className="modal-overlay">
                        <div className="modal modal-large">
                            <div className="modal-header">
                                <div>
                                    <h2>
                                        Trip Dashboard
                                    </h2>

                                    <p>
                                        {
                                            tripDashboard.salespersonName
                                        }
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="modal-close"
                                    onClick={() =>
                                        setShowTripDashboardModal(
                                            false
                                        )
                                    }
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="details-grid">
                                <div className="detail-item">
                                    <span>
                                        Salesperson
                                    </span>

                                    <strong>
                                        {
                                            tripDashboard.salespersonName
                                        }
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>
                                        Mobile
                                    </span>

                                    <strong>
                                        {
                                            tripDashboard.mobile
                                        }
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>
                                        Status
                                    </span>

                                    <strong>
                                        {tripDashboard.active
                                            ? "ACTIVE"
                                            : "INACTIVE"}
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>
                                        Dealers
                                    </span>

                                    <strong>
                                        {
                                            tripDashboard.dealerCount
                                        }
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>
                                        Beats
                                    </span>

                                    <strong>
                                        {
                                            tripDashboard.beatCount
                                        }
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>
                                        Total Van Trips
                                    </span>

                                    <strong>
                                        {
                                            tripDashboard.vanTripCount
                                        }
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>
                                        Planned Trips
                                    </span>

                                    <strong>
                                        {
                                            tripDashboard.plannedTripCount
                                        }
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>
                                        Started Trips
                                    </span>

                                    <strong>
                                        {
                                            tripDashboard.startedTripCount
                                        }
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>
                                        Completed Trips
                                    </span>

                                    <strong>
                                        {
                                            tripDashboard.completedTripCount
                                        }
                                    </strong>
                                </div>

                                <div className="detail-item">
                                    <span>
                                        Cancelled Trips
                                    </span>

                                    <strong>
                                        {
                                            tripDashboard.cancelledTripCount
                                        }
                                    </strong>
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="secondary-btn"
                                    onClick={() =>
                                        setShowTripDashboardModal(
                                            false
                                        )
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

export default Salespersons;