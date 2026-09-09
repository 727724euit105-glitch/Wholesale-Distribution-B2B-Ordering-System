import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2,
    Truck,
    Play,
    CheckCircle,
    XCircle,
    MapPin,
    Users,
} from "lucide-react";

import vanTripApi from "../api/vanTripApi";
import salespersonApi from "../api/salespersonApi";
import beatApi from "../api/beatApi";
import dealerApi from "../api/dealerApi";

import "./VanTrips.css";

const STATUS_OPTIONS = [
    "PLANNED",
    "STARTED",
    "COMPLETED",
    "CANCELLED",
];

const emptyForm = {
    tripDate: "",
    salespersonId: "",
    vehicleNumber: "",
    status: "PLANNED",
};

const statusClass = (status) => {
    switch (status) {
        case "PLANNED":
            return "badge badge-warning";

        case "STARTED":
            return "badge badge-info";

        case "COMPLETED":
            return "badge badge-success";

        case "CANCELLED":
            return "badge badge-danger";

        default:
            return "badge";
    }
};

const formatDate = (date) => {
    if (!date) {
        return "-";
    }

    const d = new Date(`${date}T00:00:00`);

    return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const getErrorMessage = (err, fallback) =>
    err.response?.data?.message ||
    err.response?.data?.error ||
    fallback;

export default function VanTrips() {
    const [trips, setTrips] = useState([]);
    const [salespersons, setSalespersons] = useState([]);
    const [beats, setBeats] = useState([]);
    const [dealers, setDealers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [showForm, setShowForm] = useState(false);
    const [showDetails, setShowDetails] = useState(false);
    const [showBeatModal, setShowBeatModal] = useState(false);
    const [showDealerModal, setShowDealerModal] = useState(false);

    const [editingTrip, setEditingTrip] = useState(null);
    const [selectedTrip, setSelectedTrip] = useState(null);

    const [form, setForm] = useState(emptyForm);

    const [selectedBeatIds, setSelectedBeatIds] = useState([]);
    const [selectedDealerIds, setSelectedDealerIds] = useState([]);

    const [actionLoading, setActionLoading] = useState(false);

    // =========================================================
    // LOAD DATA
    // =========================================================

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                tripData,
                salespersonData,
                beatData,
                dealerData,
            ] = await Promise.all([
                vanTripApi.getAll(),
                salespersonApi.getActive(),
                beatApi.getAll(),
                dealerApi.getAll(
                    0,
                    100,
                    "id",
                    "asc"
                ),
            ]);

            setTrips(tripData || []);
            setSalespersons(salespersonData || []);
            setBeats(beatData || []);

            const dealerList =
                dealerData?.content ||
                dealerData?.data ||
                dealerData ||
                [];

            setDealers(dealerList);
        } catch (err) {
            console.error(err);

            setError(
                getErrorMessage(
                    err,
                    "Failed to load van trips and related data"
                )
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // =========================================================
    // FILTER TRIPS
    // =========================================================

    const filteredTrips = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return trips.filter((trip) => {
            const matchesStatus =
                statusFilter === "ALL" ||
                trip.status === statusFilter;

            if (!matchesStatus) {
                return false;
            }

            if (!keyword) {
                return true;
            }

            return (
                String(trip.id).includes(keyword) ||
                trip.vehicleNumber
                    ?.toLowerCase()
                    .includes(keyword) ||
                trip.salespersonName
                    ?.toLowerCase()
                    .includes(keyword) ||
                trip.tripDate
                    ?.toLowerCase()
                    .includes(keyword)
            );
        });
    }, [
        trips,
        search,
        statusFilter,
    ]);

    // =========================================================
    // STATISTICS
    // =========================================================

    const stats = useMemo(() => {
        return {
            total: trips.length,

            planned: trips.filter(
                (trip) =>
                    trip.status === "PLANNED"
            ).length,

            started: trips.filter(
                (trip) =>
                    trip.status === "STARTED"
            ).length,

            completed: trips.filter(
                (trip) =>
                    trip.status === "COMPLETED"
            ).length,

            cancelled: trips.filter(
                (trip) =>
                    trip.status === "CANCELLED"
            ).length,
        };
    }, [trips]);

    // =========================================================
    // CREATE / EDIT FORM
    // =========================================================

    const openCreate = () => {
        setEditingTrip(null);
        setForm({
            ...emptyForm,
        });
        setError("");
        setShowForm(true);
    };

    const openEdit = (trip) => {
        setEditingTrip(trip);

        setForm({
            tripDate: trip.tripDate || "",
            salespersonId:
                trip.salespersonId || "",
            vehicleNumber:
                trip.vehicleNumber || "",
            status:
                trip.status || "PLANNED",
        });

        setError("");
        setShowForm(true);
    };

    const handleFormChange = (e) => {
        const {
            name,
            value,
        } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingTrip(null);
        setForm({
            ...emptyForm,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (
            !form.tripDate ||
            !form.salespersonId ||
            !form.vehicleNumber ||
            !form.status
        ) {
            setError(
                "Please fill all required fields."
            );
            return;
        }

        try {
            setSaving(true);
            setError("");

            const payload = {
                tripDate: form.tripDate,

                salespersonId:
                    Number(
                        form.salespersonId
                    ),

                vehicleNumber:
                    form.vehicleNumber.trim(),

                status: form.status,
            };

            if (editingTrip) {
                await vanTripApi.update(
                    editingTrip.id,
                    payload
                );
            } else {
                await vanTripApi.create(
                    payload
                );
            }

            closeForm();

            await loadData();
        } catch (err) {
            console.error(err);

            setError(
                getErrorMessage(
                    err,
                    "Failed to save van trip"
                )
            );
        } finally {
            setSaving(false);
        }
    };

    // =========================================================
    // VIEW DETAILS
    // =========================================================

    const openDetails = async (trip) => {
        try {
            setActionLoading(true);
            setError("");

            const latestTrip =
                await vanTripApi.getById(
                    trip.id
                );

            setSelectedTrip(
                latestTrip
            );

            setShowDetails(true);
        } catch (err) {
            console.error(err);

            setError(
                getErrorMessage(
                    err,
                    "Failed to load trip details"
                )
            );
        } finally {
            setActionLoading(false);
        }
    };

    // =========================================================
    // STATUS UPDATE
    // =========================================================

    const changeStatus = async (
        trip,
        newStatus
    ) => {
        const messages = {
            STARTED:
                "Start this van trip?",

            COMPLETED:
                "Mark this van trip as completed?",

            CANCELLED:
                "Cancel this van trip?",
        };

        if (
            messages[newStatus] &&
            !window.confirm(
                messages[newStatus]
            )
        ) {
            return;
        }

        try {
            setActionLoading(true);
            setError("");

            await vanTripApi.updateStatus(
                trip.id,
                newStatus
            );

            await loadData();

            if (
                selectedTrip?.id ===
                trip.id
            ) {
                const updated =
                    await vanTripApi.getById(
                        trip.id
                    );

                setSelectedTrip(
                    updated
                );
            }
        } catch (err) {
            console.error(err);

            setError(
                getErrorMessage(
                    err,
                    "Failed to update trip status"
                )
            );
        } finally {
            setActionLoading(false);
        }
    };

    // =========================================================
    // DELETE
    // =========================================================

    const handleDelete = async (trip) => {
        if (
            !window.confirm(
                `Delete van trip #${trip.id}?`
            )
        ) {
            return;
        }

        try {
            setActionLoading(true);
            setError("");

            await vanTripApi.remove(
                trip.id
            );

            if (
                selectedTrip?.id ===
                trip.id
            ) {
                setSelectedTrip(null);
                setShowDetails(false);
            }

            await loadData();
        } catch (err) {
            console.error(err);

            setError(
                getErrorMessage(
                    err,
                    "Failed to delete van trip"
                )
            );
        } finally {
            setActionLoading(false);
        }
    };

    // =========================================================
    // ASSIGNMENT HELPERS
    // =========================================================

    const getSalespersonId = (
        trip
    ) => Number(trip.salespersonId);

    const availableBeats = useMemo(() => {
        if (!selectedTrip) {
            return [];
        }

        return beats.filter(
            (beat) =>
                Number(
                    beat.salespersonId
                ) ===
                getSalespersonId(
                    selectedTrip
                )
        );
    }, [
        beats,
        selectedTrip,
    ]);

    const availableDealers = useMemo(() => {
        if (!selectedTrip) {
            return [];
        }

        return dealers.filter(
            (dealer) =>
                Number(
                    dealer.salespersonId
                ) ===
                getSalespersonId(
                    selectedTrip
                )
        );
    }, [
        dealers,
        selectedTrip,
    ]);

    // =========================================================
    // OPEN BEAT MODAL
    // =========================================================

    const openBeatModal = async (
        trip
    ) => {
        try {
            setActionLoading(true);
            setError("");

            const latestTrip =
                await vanTripApi.getById(
                    trip.id
                );

            setSelectedTrip(
                latestTrip
            );

            setSelectedBeatIds(
                (
                    latestTrip.beatIds ||
                    []
                ).map(Number)
            );

            setShowBeatModal(true);
        } catch (err) {
            console.error(err);

            setError(
                getErrorMessage(
                    err,
                    "Failed to load trip"
                )
            );
        } finally {
            setActionLoading(false);
        }
    };

    // =========================================================
    // OPEN DEALER MODAL
    // =========================================================

    const openDealerModal = async (
        trip
    ) => {
        try {
            setActionLoading(true);
            setError("");

            const latestTrip =
                await vanTripApi.getById(
                    trip.id
                );

            setSelectedTrip(
                latestTrip
            );

            setSelectedDealerIds(
                (
                    latestTrip.dealerIds ||
                    []
                ).map(Number)
            );

            setShowDealerModal(true);
        } catch (err) {
            console.error(err);

            setError(
                getErrorMessage(
                    err,
                    "Failed to load trip"
                )
            );
        } finally {
            setActionLoading(false);
        }
    };

    // =========================================================
    // TOGGLE CHECKBOX
    // =========================================================

    const toggleId = (
        id,
        setter
    ) => {
        setter((previous) => {
            const numericId =
                Number(id);

            if (
                previous.includes(
                    numericId
                )
            ) {
                return previous.filter(
                    (item) =>
                        item !==
                        numericId
                );
            }

            return [
                ...previous,
                numericId,
            ];
        });
    };

    // =========================================================
    // SAVE BEATS
    // =========================================================

    const saveBeats = async () => {
        if (!selectedTrip) {
            return;
        }

        try {
            setActionLoading(true);
            setError("");

            await vanTripApi.assignBeats(
                selectedTrip.id,
                selectedBeatIds
            );

            setShowBeatModal(false);

            await loadData();

            const updated =
                await vanTripApi.getById(
                    selectedTrip.id
                );

            setSelectedTrip(
                updated
            );
        } catch (err) {
            console.error(err);

            setError(
                getErrorMessage(
                    err,
                    "Failed to assign beats"
                )
            );
        } finally {
            setActionLoading(false);
        }
    };

    // =========================================================
    // SAVE DEALERS
    // =========================================================

    const saveDealers = async () => {
        if (!selectedTrip) {
            return;
        }

        try {
            setActionLoading(true);
            setError("");

            await vanTripApi.assignDealers(
                selectedTrip.id,
                selectedDealerIds
            );

            setShowDealerModal(false);

            await loadData();

            const updated =
                await vanTripApi.getById(
                    selectedTrip.id
                );

            setSelectedTrip(
                updated
            );
        } catch (err) {
            console.error(err);

            setError(
                getErrorMessage(
                    err,
                    "Failed to assign dealers"
                )
            );
        } finally {
            setActionLoading(false);
        }
    };

    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {
        return (
            <div className="page-container">

                <div className="page-header">
                    <div>
                        <h1>
                            Van Trips
                        </h1>

                        <p>
                            Loading van trips...
                        </p>
                    </div>
                </div>

                <div className="loading-state">
                    Loading...
                </div>

            </div>
        );
    }

    // =========================================================
    // PAGE
    // =========================================================

    return (
        <div className="page-container">

            {/* ================================================= */}
            {/* HEADER */}
            {/* ================================================= */}

            <div className="page-header">

                <div>
                    <h1>
                        Van Trips
                    </h1>

                    <p>
                        Manage salesperson van trips,
                        beats and assigned dealers.
                    </p>
                </div>

                <button
                    className="btn btn-primary"
                    onClick={openCreate}
                >
                    <Plus size={18} />
                    Add Van Trip
                </button>

            </div>

            {/* ================================================= */}
            {/* ERROR */}
            {/* ================================================= */}

            {error && (
                <div className="alert alert-danger">

                    {error}

                    <button
                        type="button"
                        onClick={() =>
                            setError("")
                        }
                        className="alert-close"
                    >
                        ×
                    </button>

                </div>
            )}

            {/* ================================================= */}
            {/* STATISTICS */}
            {/* ================================================= */}

            <div className="stats-grid">

                <div className="stat-card">

                    <div className="stat-icon">
                        <Truck size={22} />
                    </div>

                    <div>
                        <span>
                            Total Trips
                        </span>

                        <strong>
                            {stats.total}
                        </strong>
                    </div>

                </div>

                <div className="stat-card">

                    <div className="stat-icon">
                        <Truck size={22} />
                    </div>

                    <div>
                        <span>
                            Planned
                        </span>

                        <strong>
                            {stats.planned}
                        </strong>
                    </div>

                </div>

                <div className="stat-card">

                    <div className="stat-icon">
                        <Play size={22} />
                    </div>

                    <div>
                        <span>
                            Started
                        </span>

                        <strong>
                            {stats.started}
                        </strong>
                    </div>

                </div>

                <div className="stat-card">

                    <div className="stat-icon">
                        <CheckCircle
                            size={22}
                        />
                    </div>

                    <div>
                        <span>
                            Completed
                        </span>

                        <strong>
                            {stats.completed}
                        </strong>
                    </div>

                </div>

                <div className="stat-card">

                    <div className="stat-icon">
                        <XCircle size={22} />
                    </div>

                    <div>
                        <span>
                            Cancelled
                        </span>

                        <strong>
                            {stats.cancelled}
                        </strong>
                    </div>

                </div>

            </div>

            {/* ================================================= */}
            {/* TABLE CARD */}
            {/* ================================================= */}

            <div className="card">

                {/* ================================================= */}
                {/* TOOLBAR */}
                {/* ================================================= */}

                <div className="toolbar">

                    <div className="search-box">

                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search vehicle, salesperson or trip..."
                            value={search}
                            onChange={(e) =>
                                setSearch(
                                    e.target.value
                                )
                            }
                        />

                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) =>
                            setStatusFilter(
                                e.target.value
                            )
                        }
                        className="form-control"
                    >

                        <option value="ALL">
                            All Statuses
                        </option>

                        {STATUS_OPTIONS.map(
                            (status) => (
                                <option
                                    key={status}
                                    value={status}
                                >
                                    {status}
                                </option>
                            )
                        )}

                    </select>

                </div>

                {/* ================================================= */}
                {/* TABLE */}
                {/* ================================================= */}

                <div className="table-container">

                    <table className="data-table">

                        <thead>

                        <tr>
                            <th>ID</th>
                            <th>Date</th>
                            <th>Salesperson</th>
                            <th>Vehicle</th>
                            <th>Status</th>
                            <th>Beats</th>
                            <th>Dealers</th>
                            <th>Actions</th>
                        </tr>

                        </thead>

                        <tbody>

                        {filteredTrips.length ===
                        0 ? (

                            <tr>
                                <td
                                    colSpan="8"
                                    className="empty-state"
                                >
                                    No van trips found.
                                </td>
                            </tr>

                        ) : (

                            filteredTrips.map(
                                (trip) => (
                                    <tr
                                        key={
                                            trip.id
                                        }
                                    >

                                        <td>
                                            #
                                            {
                                                trip.id
                                            }
                                        </td>

                                        <td>
                                            {formatDate(
                                                trip.tripDate
                                            )}
                                        </td>

                                        <td>
                                            {
                                                trip.salespersonName ||
                                                "-"
                                            }
                                        </td>

                                        <td>
                                            <strong>
                                                {
                                                    trip.vehicleNumber
                                                }
                                            </strong>
                                        </td>

                                        <td>

                                                <span
                                                    className={statusClass(
                                                        trip.status
                                                    )}
                                                >
                                                    {
                                                        trip.status
                                                    }
                                                </span>

                                        </td>

                                        <td>
                                            {
                                                trip.beatNames
                                                    ?.length ||
                                                0
                                            }
                                        </td>

                                        <td>
                                            {
                                                trip.dealerNames
                                                    ?.length ||
                                                0
                                            }
                                        </td>

                                        <td>

                                            <div className="action-buttons">

                                                {/* VIEW */}
                                                <button
                                                    type="button"
                                                    className="btn-icon"
                                                    title="View"
                                                    onClick={() =>
                                                        openDetails(
                                                            trip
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
                                                {trip.status !==
                                                    "COMPLETED" &&
                                                    trip.status !==
                                                    "CANCELLED" && (
                                                        <button
                                                            type="button"
                                                            className="btn-icon"
                                                            title="Edit"
                                                            onClick={() =>
                                                                openEdit(
                                                                    trip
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

                                                {/* ASSIGN BEATS */}
                                                <button
                                                    type="button"
                                                    className="btn-icon"
                                                    title="Assign Beats"
                                                    onClick={() =>
                                                        openBeatModal(
                                                            trip
                                                        )
                                                    }
                                                >
                                                    <MapPin
                                                        size={
                                                            17
                                                        }
                                                    />
                                                </button>

                                                {/* ASSIGN DEALERS */}
                                                <button
                                                    type="button"
                                                    className="btn-icon"
                                                    title="Assign Dealers"
                                                    onClick={() =>
                                                        openDealerModal(
                                                            trip
                                                        )
                                                    }
                                                >
                                                    <Users
                                                        size={
                                                            17
                                                        }
                                                    />
                                                </button>

                                                {/* START */}
                                                {trip.status ===
                                                    "PLANNED" && (
                                                        <button
                                                            type="button"
                                                            className="btn-icon"
                                                            title="Start"
                                                            onClick={() =>
                                                                changeStatus(
                                                                    trip,
                                                                    "STARTED"
                                                                )
                                                            }
                                                        >
                                                            <Play
                                                                size={
                                                                    17
                                                                }
                                                            />
                                                        </button>
                                                    )}

                                                {/* COMPLETE */}
                                                {trip.status ===
                                                    "STARTED" && (
                                                        <button
                                                            type="button"
                                                            className="btn-icon"
                                                            title="Complete"
                                                            onClick={() =>
                                                                changeStatus(
                                                                    trip,
                                                                    "COMPLETED"
                                                                )
                                                            }
                                                        >
                                                            <CheckCircle
                                                                size={
                                                                    17
                                                                }
                                                            />
                                                        </button>
                                                    )}

                                                {/* CANCEL */}
                                                {trip.status !==
                                                    "COMPLETED" &&
                                                    trip.status !==
                                                    "CANCELLED" && (
                                                        <button
                                                            type="button"
                                                            className="btn-icon"
                                                            title="Cancel"
                                                            onClick={() =>
                                                                changeStatus(
                                                                    trip,
                                                                    "CANCELLED"
                                                                )
                                                            }
                                                        >
                                                            <XCircle
                                                                size={
                                                                    17
                                                                }
                                                            />
                                                        </button>
                                                    )}

                                                {/* DELETE */}
                                                <button
                                                    type="button"
                                                    className="btn-icon danger"
                                                    title="Delete"
                                                    onClick={() =>
                                                        handleDelete(
                                                            trip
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
                            )

                        )}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* ================================================= */}
            {/* CREATE / EDIT MODAL */}
            {/* ================================================= */}

            {showForm && (
                <div className="modal-overlay">

                    <div className="modal">

                        <div className="modal-header">

                            <h2>
                                {editingTrip
                                    ? "Edit Van Trip"
                                    : "Add Van Trip"}
                            </h2>

                            <button
                                type="button"
                                className="modal-close"
                                onClick={
                                    closeForm
                                }
                            >
                                ×
                            </button>

                        </div>

                        <form
                            onSubmit={
                                handleSubmit
                            }
                        >

                            <div className="modal-body">

                                {/* DATE */}

                                <div className="form-group">

                                    <label>
                                        Trip Date *
                                    </label>

                                    <input
                                        type="date"
                                        name="tripDate"
                                        className="form-control"
                                        value={
                                            form.tripDate
                                        }
                                        onChange={
                                            handleFormChange
                                        }
                                        required
                                    />

                                </div>

                                {/* SALESPERSON */}

                                <div className="form-group">

                                    <label>
                                        Salesperson *
                                    </label>

                                    <select
                                        name="salespersonId"
                                        className="form-control"
                                        value={
                                            form.salespersonId
                                        }
                                        onChange={
                                            handleFormChange
                                        }
                                        required
                                    >

                                        <option value="">
                                            Select Salesperson
                                        </option>

                                        {salespersons.map(
                                            (sp) => (
                                                <option
                                                    key={
                                                        sp.id
                                                    }
                                                    value={
                                                        sp.id
                                                    }
                                                >
                                                    {
                                                        sp.name
                                                    }
                                                </option>
                                            )
                                        )}

                                    </select>

                                </div>

                                {/* VEHICLE */}

                                <div className="form-group">

                                    <label>
                                        Vehicle Number *
                                    </label>

                                    <input
                                        type="text"
                                        name="vehicleNumber"
                                        className="form-control"
                                        placeholder="TN 38 AB 1234"
                                        value={
                                            form.vehicleNumber
                                        }
                                        onChange={
                                            handleFormChange
                                        }
                                        required
                                    />

                                </div>

                                {/* STATUS */}

                                <div className="form-group">

                                    <label>
                                        Status *
                                    </label>

                                    <select
                                        name="status"
                                        className="form-control"
                                        value={
                                            form.status
                                        }
                                        onChange={
                                            handleFormChange
                                        }
                                        required
                                    >

                                        {STATUS_OPTIONS.map(
                                            (status) => (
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

                                    {editingTrip && (
                                        <small>
                                            Prefer the status
                                            buttons on the trip
                                            list for normal
                                            status transitions.
                                        </small>
                                    )}

                                </div>

                            </div>

                            <div className="modal-footer">

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={
                                        closeForm
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={
                                        saving
                                    }
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingTrip
                                            ? "Update Trip"
                                            : "Create Trip"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

            {/* ================================================= */}
            {/* DETAILS MODAL */}
            {/* ================================================= */}

            {showDetails &&
                selectedTrip && (
                    <div className="modal-overlay">

                        <div className="modal modal-large">

                            <div className="modal-header">

                                <h2>
                                    Van Trip #
                                    {
                                        selectedTrip.id
                                    }
                                </h2>

                                <button
                                    type="button"
                                    className="modal-close"
                                    onClick={() =>
                                        setShowDetails(
                                            false
                                        )
                                    }
                                >
                                    ×
                                </button>

                            </div>

                            <div className="modal-body">

                                <div className="detail-grid">

                                    <div>
                                        <span>
                                            Trip Date
                                        </span>

                                        <strong>
                                            {formatDate(
                                                selectedTrip.tripDate
                                            )}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>
                                            Salesperson
                                        </span>

                                        <strong>
                                            {
                                                selectedTrip.salespersonName
                                            }
                                        </strong>
                                    </div>

                                    <div>
                                        <span>
                                            Vehicle
                                        </span>

                                        <strong>
                                            {
                                                selectedTrip.vehicleNumber
                                            }
                                        </strong>
                                    </div>

                                    <div>
                                        <span>
                                            Status
                                        </span>

                                        <strong>
                                            <span
                                                className={statusClass(
                                                    selectedTrip.status
                                                )}
                                            >
                                                {
                                                    selectedTrip.status
                                                }
                                            </span>
                                        </strong>
                                    </div>

                                </div>

                                <hr />

                                {/* BEATS */}

                                <div className="detail-section">

                                    <h3>
                                        Assigned Beats
                                    </h3>

                                    {selectedTrip
                                        .beatNames
                                        ?.length ? (

                                        <div className="tag-list">

                                            {selectedTrip.beatNames.map(
                                                (
                                                    name,
                                                    index
                                                ) => (
                                                    <span
                                                        className="tag"
                                                        key={
                                                            selectedTrip
                                                                .beatIds?.[
                                                                index
                                                                ] ||
                                                            name
                                                        }
                                                    >
                                                        {
                                                            name
                                                        }
                                                    </span>
                                                )
                                            )}

                                        </div>

                                    ) : (

                                        <p>
                                            No beats assigned.
                                        </p>

                                    )}

                                </div>

                                {/* DEALERS */}

                                <div className="detail-section">

                                    <h3>
                                        Assigned Dealers
                                    </h3>

                                    {selectedTrip
                                        .dealerNames
                                        ?.length ? (

                                        <div className="tag-list">

                                            {selectedTrip.dealerNames.map(
                                                (
                                                    name,
                                                    index
                                                ) => (
                                                    <span
                                                        className="tag"
                                                        key={
                                                            selectedTrip
                                                                .dealerIds?.[
                                                                index
                                                                ] ||
                                                            name
                                                        }
                                                    >
                                                        {
                                                            name
                                                        }
                                                    </span>
                                                )
                                            )}

                                        </div>

                                    ) : (

                                        <p>
                                            No dealers assigned.
                                        </p>

                                    )}

                                </div>

                            </div>

                            <div className="modal-footer">

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() =>
                                        setShowDetails(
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

            {/* ================================================= */}
            {/* ASSIGN BEATS MODAL */}
            {/* ================================================= */}

            {showBeatModal &&
                selectedTrip && (
                    <div className="modal-overlay">

                        <div className="modal modal-large">

                            <div className="modal-header">

                                <h2>
                                    Assign Beats
                                </h2>

                                <button
                                    type="button"
                                    className="modal-close"
                                    onClick={() =>
                                        setShowBeatModal(
                                            false
                                        )
                                    }
                                >
                                    ×
                                </button>

                            </div>

                            <div className="modal-body">

                                <p>
                                    Select active beats
                                    assigned to{" "}
                                    <strong>
                                        {
                                            selectedTrip.salespersonName
                                        }
                                    </strong>
                                    .
                                </p>

                                <div className="selection-list">

                                    {availableBeats.length ===
                                    0 ? (

                                        <div className="empty-state">
                                            No beats found
                                            for this
                                            salesperson.
                                        </div>

                                    ) : (

                                        availableBeats.map(
                                            (beat) => (
                                                <label
                                                    className="selection-item"
                                                    key={
                                                        beat.id
                                                    }
                                                >

                                                    <input
                                                        type="checkbox"
                                                        checked={selectedBeatIds.includes(
                                                            Number(
                                                                beat.id
                                                            )
                                                        )}
                                                        onChange={() =>
                                                            toggleId(
                                                                beat.id,
                                                                setSelectedBeatIds
                                                            )
                                                        }
                                                    />

                                                    <span>

                                                        <strong>
                                                            {
                                                                beat.name
                                                            }
                                                        </strong>

                                                        {beat.area && (
                                                            <small>
                                                                {
                                                                    beat.area
                                                                }
                                                            </small>
                                                        )}

                                                    </span>

                                                </label>
                                            )
                                        )

                                    )}

                                </div>

                            </div>

                            <div className="modal-footer">

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() =>
                                        setShowBeatModal(
                                            false
                                        )
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={
                                        saveBeats
                                    }
                                    disabled={
                                        actionLoading
                                    }
                                >
                                    {actionLoading
                                        ? "Saving..."
                                        : "Assign Beats"}
                                </button>

                            </div>

                        </div>

                    </div>
                )}

            {/* ================================================= */}
            {/* ASSIGN DEALERS MODAL */}
            {/* ================================================= */}

            {showDealerModal &&
                selectedTrip && (
                    <div className="modal-overlay">

                        <div className="modal modal-large">

                            <div className="modal-header">

                                <h2>
                                    Assign Dealers
                                </h2>

                                <button
                                    type="button"
                                    className="modal-close"
                                    onClick={() =>
                                        setShowDealerModal(
                                            false
                                        )
                                    }
                                >
                                    ×
                                </button>

                            </div>

                            <div className="modal-body">

                                <p>
                                    Select dealers assigned
                                    to{" "}
                                    <strong>
                                        {
                                            selectedTrip.salespersonName
                                        }
                                    </strong>
                                    .
                                </p>

                                <div className="selection-list">

                                    {availableDealers.length ===
                                    0 ? (

                                        <div className="empty-state">
                                            No dealers found
                                            for this
                                            salesperson.
                                        </div>

                                    ) : (

                                        availableDealers.map(
                                            (dealer) => (
                                                <label
                                                    className="selection-item"
                                                    key={
                                                        dealer.id
                                                    }
                                                >

                                                    <input
                                                        type="checkbox"
                                                        checked={selectedDealerIds.includes(
                                                            Number(
                                                                dealer.id
                                                            )
                                                        )}
                                                        onChange={() =>
                                                            toggleId(
                                                                dealer.id,
                                                                setSelectedDealerIds
                                                            )
                                                        }
                                                    />

                                                    <span>

                                                        <strong>
                                                            {
                                                                dealer.name
                                                            }
                                                        </strong>

                                                        {dealer.code && (
                                                            <small>
                                                                {
                                                                    dealer.code
                                                                }
                                                            </small>
                                                        )}

                                                    </span>

                                                </label>
                                            )
                                        )

                                    )}

                                </div>

                            </div>

                            <div className="modal-footer">

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() =>
                                        setShowDealerModal(
                                            false
                                        )
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={
                                        saveDealers
                                    }
                                    disabled={
                                        actionLoading
                                    }
                                >
                                    {actionLoading
                                        ? "Saving..."
                                        : "Assign Dealers"}
                                </button>

                            </div>

                        </div>

                    </div>
                )}

        </div>
    );
}