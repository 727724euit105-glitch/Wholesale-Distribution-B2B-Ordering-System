import { useEffect, useMemo, useState } from "react";
import {
    Eye,
    MapPin,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
    Users,
} from "lucide-react";

import beatApi from "../api/beatApi";
import salespersonApi from "../api/salespersonApi";

const EMPTY_FORM = {
    beatName: "",
    area: "",
    salespersonId: "",
    status: "ACTIVE",
};

export default function Beats() {
    const [beats, setBeats] = useState([]);
    const [salespersons, setSalespersons] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);

    const [viewBeat, setViewBeat] = useState(null);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [beatData, salespersonData] = await Promise.all([
                beatApi.getAll(),
                salespersonApi.getActive(),
            ]);

            setBeats(Array.isArray(beatData) ? beatData : []);
            setSalespersons(
                Array.isArray(salespersonData) ? salespersonData : []
            );
        } catch (err) {
            console.error("BEATS LOAD ERROR:", err);
            setError(
                err.response?.data?.message ||
                "Failed to load beats."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredBeats = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return beats.filter((beat) => {
            const matchesSearch =
                !keyword ||
                beat.beatName?.toLowerCase().includes(keyword) ||
                beat.area?.toLowerCase().includes(keyword) ||
                beat.salespersonName?.toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === "ALL" ||
                beat.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [beats, search, statusFilter]);

    const totalBeats = beats.length;

    const activeBeats = beats.filter(
        (beat) => beat.status === "ACTIVE"
    ).length;

    const inactiveBeats = beats.filter(
        (beat) => beat.status === "INACTIVE"
    ).length;

    const openAddForm = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setShowForm(true);
        setError("");
    };

    const openEditForm = (beat) => {
        setEditingId(beat.id);

        setForm({
            beatName: beat.beatName || "",
            area: beat.area || "",
            salespersonId: beat.salespersonId || "",
            status: beat.status || "ACTIVE",
        });

        setShowForm(true);
        setError("");
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(EMPTY_FORM);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.beatName.trim()) {
            setError("Beat name is required.");
            return;
        }

        if (!form.area.trim()) {
            setError("Area is required.");
            return;
        }

        if (!form.salespersonId) {
            setError("Salesperson is required.");
            return;
        }

        if (!form.status) {
            setError("Beat status is required.");
            return;
        }

        try {
            setError("");

            const payload = {
                beatName: form.beatName.trim(),
                area: form.area.trim(),
                salespersonId: Number(form.salespersonId),
                status: form.status,
            };

            if (editingId) {
                await beatApi.update(editingId, payload);
            } else {
                await beatApi.create(payload);
            }

            closeForm();
            await loadData();
        } catch (err) {
            console.error("BEAT SAVE ERROR:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Failed to save beat."
            );
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this beat?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await beatApi.remove(id);
            await loadData();
        } catch (err) {
            console.error("BEAT DELETE ERROR:", err);

            setError(
                err.response?.data?.message ||
                "Failed to delete beat."
            );
        }
    };

    return (
        <div className="page-container">

            {/* HEADER */}
            <div className="page-header">
                <div>
                    <h1>Beats</h1>
                    <p>Manage sales routes and salesperson beat assignments</p>
                </div>

                <button className="primary-btn" onClick={openAddForm}>
                    <Plus size={18} />
                    Add Beat
                </button>
            </div>

            {/* ERROR */}
            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {/* STATS */}
            <div className="stats-grid">

                <div className="stat-card">
                    <div className="stat-icon">
                        <MapPin size={22} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Total Beats
                        </div>

                        <div className="stat-value">
                            {totalBeats}
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Users size={22} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Active
                        </div>

                        <div className="stat-value">
                            {activeBeats}
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <MapPin size={22} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Inactive
                        </div>

                        <div className="stat-value">
                            {inactiveBeats}
                        </div>
                    </div>
                </div>

            </div>

            {/* CONTENT */}
            <div className="content-card">

                <div className="table-toolbar">

                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search beat, area or salesperson..."
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                        />
                    </div>

                    <select
                        className="status-filter"
                        value={statusFilter}
                        onChange={(e) =>
                            setStatusFilter(e.target.value)
                        }
                    >
                        <option value="ALL">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>

                </div>

                {loading ? (
                    <div className="empty-state">
                        Loading beats...
                    </div>
                ) : filteredBeats.length === 0 ? (
                    <div className="empty-state">
                        No beats found.
                    </div>
                ) : (
                    <div className="table-container">

                        <table className="data-table">

                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Beat Name</th>
                                <th>Area</th>
                                <th>Salesperson</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>

                            {filteredBeats.map((beat) => (
                                <tr key={beat.id}>

                                    <td>
                                        #{beat.id}
                                    </td>

                                    <td>
                                        <strong>
                                            {beat.beatName}
                                        </strong>
                                    </td>

                                    <td>
                                        {beat.area}
                                    </td>

                                    <td>
                                        {beat.salespersonName ||
                                            "—"}
                                    </td>

                                    <td>
                                            <span
                                                className={`status-badge ${
                                                    beat.status ===
                                                    "ACTIVE"
                                                        ? "status-completed"
                                                        : "status-cancelled"
                                                }`}
                                            >
                                                {beat.status}
                                            </span>
                                    </td>

                                    <td>
                                        <div className="action-buttons">

                                            <button
                                                className="icon-btn"
                                                title="View"
                                                onClick={() =>
                                                    setViewBeat(
                                                        beat
                                                    )
                                                }
                                            >
                                                <Eye size={17} />
                                            </button>

                                            <button
                                                className="icon-btn"
                                                title="Edit"
                                                onClick={() =>
                                                    openEditForm(
                                                        beat
                                                    )
                                                }
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                className="icon-btn"
                                                title="Delete"
                                                onClick={() =>
                                                    handleDelete(
                                                        beat.id
                                                    )
                                                }
                                            >
                                                <Trash2 size={17} />
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

            {/* ADD / EDIT MODAL */}
            {showForm && (
                <div className="modal-overlay">

                    <div className="modal">

                        <div className="modal-header">

                            <div>
                                <h2>
                                    {editingId
                                        ? "Edit Beat"
                                        : "Add Beat"}
                                </h2>

                                <p>
                                    Enter beat assignment details
                                </p>
                            </div>

                            <button
                                className="modal-close"
                                onClick={closeForm}
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="form-group">
                                <label>
                                    Beat Name
                                </label>

                                <input
                                    type="text"
                                    name="beatName"
                                    value={form.beatName}
                                    onChange={handleChange}
                                    placeholder="Enter beat name"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Area
                                </label>

                                <input
                                    type="text"
                                    name="area"
                                    value={form.area}
                                    onChange={handleChange}
                                    placeholder="Enter area"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Salesperson
                                </label>

                                <select
                                    name="salespersonId"
                                    value={form.salespersonId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select salesperson
                                    </option>

                                    {salespersons.map(
                                        (salesperson) => (
                                            <option
                                                key={
                                                    salesperson.id
                                                }
                                                value={
                                                    salesperson.id
                                                }
                                            >
                                                {
                                                    salesperson.name
                                                }
                                            </option>
                                        )
                                    )}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>
                                    Status
                                </label>

                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="ACTIVE">
                                        ACTIVE
                                    </option>

                                    <option value="INACTIVE">
                                        INACTIVE
                                    </option>
                                </select>
                            </div>

                            <div className="modal-actions">

                                <button
                                    type="button"
                                    className="secondary-btn"
                                    onClick={closeForm}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-btn"
                                >
                                    {editingId
                                        ? "Update Beat"
                                        : "Create Beat"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

            {/* VIEW MODAL */}
            {viewBeat && (
                <div className="modal-overlay">

                    <div className="modal">

                        <div className="modal-header">

                            <div>
                                <h2>
                                    Beat Details
                                </h2>

                                <p>
                                    Beat #{viewBeat.id}
                                </p>
                            </div>

                            <button
                                className="modal-close"
                                onClick={() =>
                                    setViewBeat(null)
                                }
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <div className="details-grid">

                            <div className="detail-item">
                                <span>ID</span>
                                <strong>
                                    #{viewBeat.id}
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>Beat Name</span>
                                <strong>
                                    {viewBeat.beatName}
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>Area</span>
                                <strong>
                                    {viewBeat.area}
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>Salesperson</span>
                                <strong>
                                    {viewBeat.salespersonName ||
                                        "—"}
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>Salesperson ID</span>
                                <strong>
                                    {viewBeat.salespersonId ||
                                        "—"}
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>Status</span>
                                <strong>
                                    {viewBeat.status}
                                </strong>
                            </div>

                        </div>

                        <div className="modal-actions">

                            <button
                                className="secondary-btn"
                                onClick={() =>
                                    setViewBeat(null)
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
}