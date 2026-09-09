import { useEffect, useMemo, useState } from "react";
import {
    CheckCircle2,
    Eye,
    Plus,
    Search,
    Trash2,
    XCircle,
} from "lucide-react";

import schemeApi from "../api/schemeApi";
import productApi from "../api/productApi";
import { useAuth } from "../context/AuthContext";

export default function Schemes() {

    // =========================================================
    // AUTH / ROLE
    // =========================================================

    const { user } = useAuth();

    // ONLY ADMIN CAN MANAGE SCHEMES
    //
    // ADMIN       -> Create / Activate / Deactivate / Delete
    // SALESPERSON -> View only
    // DEALER      -> View only
    //
    const canManageSchemes = user?.role === "ADMIN";

    // =========================================================
    // STATE
    // =========================================================

    const [schemes, setSchemes] = useState([]);
    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [selectedScheme, setSelectedScheme] = useState(null);

    const [form, setForm] = useState({
        schemeName: "",
        productId: "",
        minimumQuantity: "",
        discountPercentage: "",
        budget: "",
        startDate: "",
        endDate: "",
        active: true,
    });

    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    // =========================================================
    // LOAD DATA
    // =========================================================

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [schemeData, productData] = await Promise.all([
                schemeApi.getAll(),
                productApi.getAll(0, 100, "id", "asc"),
            ]);

            setSchemes(schemeData || []);

            // Handle paginated product response
            const productList =
                productData?.content ||
                productData?.data ||
                productData ||
                [];

            setProducts(productList);

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Failed to load schemes and products"
            );

        } finally {
            setLoading(false);
        }
    };

    // =========================================================
    // SEARCH
    // =========================================================

    const filteredSchemes = useMemo(() => {
        const keyword = search.toLowerCase().trim();

        if (!keyword) {
            return schemes;
        }

        return schemes.filter((scheme) =>
            [
                scheme.schemeName,
                scheme.productName,
                scheme.active ? "active" : "inactive",
            ]
                .filter(Boolean)
                .some((value) =>
                    String(value)
                        .toLowerCase()
                        .includes(keyword)
                )
        );
    }, [schemes, search]);

    // =========================================================
    // STATISTICS
    // =========================================================

    const activeCount = schemes.filter(
        (scheme) => scheme.active
    ).length;

    const inactiveCount =
        schemes.length - activeCount;

    // =========================================================
    // FORM
    // =========================================================

    const resetForm = () => {
        setForm({
            schemeName: "",
            productId: "",
            minimumQuantity: "",
            discountPercentage: "",
            budget: "",
            startDate: "",
            endDate: "",
            active: true,
        });
    };

    const handleChange = (e) => {
        const {
            name,
            value,
            type,
            checked,
        } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]:
                type === "checkbox"
                    ? checked
                    : value,
        }));
    };

    // =========================================================
    // CREATE SCHEME
    // ADMIN ONLY
    // =========================================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!canManageSchemes) {
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const payload = {
                schemeName: form.schemeName.trim(),
                productId: Number(form.productId),
                minimumQuantity: Number(
                    form.minimumQuantity
                ),
                discountPercentage: Number(
                    form.discountPercentage
                ),
                budget: Number(form.budget),
                startDate: form.startDate,
                endDate: form.endDate,
                active: form.active,
            };

            await schemeApi.create(payload);

            setMessage(
                "Scheme created successfully."
            );

            setShowForm(false);

            resetForm();

            await loadData();

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Failed to create scheme"
            );

        } finally {
            setSaving(false);
        }
    };

    // =========================================================
    // ACTIVATE / DEACTIVATE
    // ADMIN ONLY
    // =========================================================

    const handleToggleStatus = async (scheme) => {

        if (!canManageSchemes) {
            return;
        }

        try {
            setError("");
            setMessage("");

            await schemeApi.updateStatus(
                scheme.id,
                !scheme.active
            );

            setMessage(
                `Scheme ${
                    !scheme.active
                        ? "activated"
                        : "deactivated"
                } successfully.`
            );

            await loadData();

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Failed to update scheme status"
            );
        }
    };

    // =========================================================
    // DELETE
    // ADMIN ONLY
    // =========================================================

    const handleDelete = async (scheme) => {

        if (!canManageSchemes) {
            return;
        }

        const confirmed = window.confirm(
            `Delete scheme "${scheme.schemeName}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");
            setMessage("");

            await schemeApi.remove(scheme.id);

            setMessage(
                "Scheme deleted successfully."
            );

            await loadData();

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Failed to delete scheme"
            );
        }
    };

    // =========================================================
    // FORMAT MONEY
    // =========================================================

    const formatMoney = (value) => {
        return new Intl.NumberFormat(
            "en-IN",
            {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 2,
            }
        ).format(Number(value || 0));
    };

    // =========================================================
    // FORMAT DATE
    // =========================================================

    const formatDate = (value) => {
        if (!value) {
            return "-";
        }

        const date = new Date(
            `${value}T00:00:00`
        );

        return date.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
            }
        );
    };

    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {
        return (
            <div style={styles.page}>
                <div style={styles.loading}>
                    Loading schemes...
                </div>
            </div>
        );
    }

    // =========================================================
    // RENDER
    // =========================================================

    return (
        <div style={styles.page}>

            {/* ================================================= */}
            {/* HEADER */}
            {/* ================================================= */}

            <div style={styles.header}>

                <div>
                    <h1 style={styles.title}>
                        Schemes
                    </h1>

                    <p style={styles.subtitle}>
                        {canManageSchemes
                            ? "Manage product discounts and promotional schemes."
                            : "View available product discounts and promotional schemes."}
                    </p>
                </div>

                {/* ================================================= */}
                {/* ADMIN ONLY - ADD SCHEME */}
                {/* ================================================= */}

                {canManageSchemes && (
                    <button
                        style={styles.primaryButton}
                        onClick={() => {
                            resetForm();
                            setShowForm(true);
                        }}
                    >
                        <Plus size={18} />
                        Add Scheme
                    </button>
                )}

            </div>

            {/* ================================================= */}
            {/* SUCCESS MESSAGE */}
            {/* ================================================= */}

            {message && (
                <div style={styles.successMessage}>
                    <CheckCircle2 size={18} />
                    {message}
                </div>
            )}

            {/* ================================================= */}
            {/* ERROR MESSAGE */}
            {/* ================================================= */}

            {error && (
                <div style={styles.errorMessage}>
                    <XCircle size={18} />
                    {error}
                </div>
            )}

            {/* ================================================= */}
            {/* STATISTICS */}
            {/* ================================================= */}

            <div style={styles.statsGrid}>

                <div style={styles.statCard}>
                    <div style={styles.statLabel}>
                        Total Schemes
                    </div>

                    <div style={styles.statValue}>
                        {schemes.length}
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statLabel}>
                        Active
                    </div>

                    <div style={styles.statValue}>
                        {activeCount}
                    </div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statLabel}>
                        Inactive
                    </div>

                    <div style={styles.statValue}>
                        {inactiveCount}
                    </div>
                </div>

            </div>

            {/* ================================================= */}
            {/* SCHEMES TABLE */}
            {/* ================================================= */}

            <div style={styles.card}>

                {/* SEARCH */}
                <div style={styles.toolbar}>

                    <div style={styles.searchBox}>

                        <Search
                            size={18}
                            color="#64748b"
                        />

                        <input
                            type="text"
                            placeholder="Search schemes..."
                            value={search}
                            onChange={(e) =>
                                setSearch(
                                    e.target.value
                                )
                            }
                            style={styles.searchInput}
                        />

                    </div>

                </div>

                <div style={styles.tableWrapper}>

                    <table style={styles.table}>

                        <thead>
                        <tr>

                            <th style={styles.th}>
                                Scheme
                            </th>

                            <th style={styles.th}>
                                Product
                            </th>

                            <th style={styles.th}>
                                Min Qty
                            </th>

                            <th style={styles.th}>
                                Discount
                            </th>

                            <th style={styles.th}>
                                Budget
                            </th>

                            <th style={styles.th}>
                                Used
                            </th>

                            <th style={styles.th}>
                                Validity
                            </th>

                            <th style={styles.th}>
                                Status
                            </th>

                            {/* ================================================= */}
                            {/* ACTIONS COLUMN */}
                            {/* ================================================= */}

                            <th style={styles.th}>
                                Actions
                            </th>

                        </tr>
                        </thead>

                        <tbody>

                        {filteredSchemes.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="9"
                                    style={styles.empty}
                                >
                                    No schemes found.
                                </td>

                            </tr>

                        ) : (

                            filteredSchemes.map(
                                (scheme) => (

                                    <tr
                                        key={scheme.id}
                                    >

                                        <td style={styles.td}>
                                            <strong>
                                                {
                                                    scheme.schemeName
                                                }
                                            </strong>
                                        </td>

                                        <td style={styles.td}>
                                            {
                                                scheme.productName
                                            }
                                        </td>

                                        <td style={styles.td}>
                                            {
                                                scheme.minimumQuantity
                                            }
                                        </td>

                                        <td style={styles.td}>
                                            <strong>
                                                {Number(
                                                    scheme.discountPercentage ||
                                                    0
                                                ).toFixed(2)}
                                                %
                                            </strong>
                                        </td>

                                        <td style={styles.td}>
                                            {formatMoney(
                                                scheme.budget
                                            )}
                                        </td>

                                        <td style={styles.td}>
                                            {formatMoney(
                                                scheme.usedBudget
                                            )}
                                        </td>

                                        <td style={styles.td}>

                                            <div>
                                                {formatDate(
                                                    scheme.startDate
                                                )}
                                            </div>

                                            <div
                                                style={
                                                    styles.dateTo
                                                }
                                            >
                                                to{" "}
                                                {formatDate(
                                                    scheme.endDate
                                                )}
                                            </div>

                                        </td>

                                        <td style={styles.td}>

                                            <span
                                                style={{
                                                    ...styles.status,
                                                    ...(scheme.active
                                                        ? styles.activeStatus
                                                        : styles.inactiveStatus),
                                                }}
                                            >
                                                {scheme.active
                                                    ? "ACTIVE"
                                                    : "INACTIVE"}
                                            </span>

                                        </td>

                                        {/* ================================================= */}
                                        {/* ACTIONS */}
                                        {/* ================================================= */}

                                        <td style={styles.td}>

                                            <div
                                                style={
                                                    styles.actions
                                                }
                                            >

                                                {/* ============================== */}
                                                {/* VIEW - EVERYONE */}
                                                {/* ============================== */}

                                                <button
                                                    title="View"
                                                    style={
                                                        styles.iconButton
                                                    }
                                                    onClick={() =>
                                                        setSelectedScheme(
                                                            scheme
                                                        )
                                                    }
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                {/* ============================== */}
                                                {/* ADMIN ONLY */}
                                                {/* ACTIVATE / DEACTIVATE */}
                                                {/* ============================== */}

                                                {canManageSchemes && (
                                                    <button
                                                        title={
                                                            scheme.active
                                                                ? "Deactivate"
                                                                : "Activate"
                                                        }
                                                        style={
                                                            styles.iconButton
                                                        }
                                                        onClick={() =>
                                                            handleToggleStatus(
                                                                scheme
                                                            )
                                                        }
                                                    >
                                                        {scheme.active ? (
                                                            <XCircle
                                                                size={17}
                                                            />
                                                        ) : (
                                                            <CheckCircle2
                                                                size={17}
                                                            />
                                                        )}
                                                    </button>
                                                )}

                                                {/* ============================== */}
                                                {/* ADMIN ONLY */}
                                                {/* DELETE */}
                                                {/* ============================== */}

                                                {canManageSchemes && (
                                                    <button
                                                        title="Delete"
                                                        style={
                                                            styles.deleteButton
                                                        }
                                                        onClick={() =>
                                                            handleDelete(
                                                                scheme
                                                            )
                                                        }
                                                    >
                                                        <Trash2
                                                            size={17}
                                                        />
                                                    </button>
                                                )}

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
            {/* ADD SCHEME MODAL */}
            {/* ADMIN ONLY */}
            {/* ================================================= */}

            {canManageSchemes && showForm && (

                <div style={styles.modalOverlay}>

                    <div style={styles.modal}>

                        <div style={styles.modalHeader}>

                            <div>

                                <h2 style={styles.modalTitle}>
                                    Add Scheme
                                </h2>

                                <p
                                    style={
                                        styles.modalSubtitle
                                    }
                                >
                                    Create a new product promotion
                                </p>

                            </div>

                            <button
                                style={styles.closeButton}
                                onClick={() =>
                                    setShowForm(false)
                                }
                            >
                                ×
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div style={styles.formGrid}>

                                {/* SCHEME NAME */}

                                <div
                                    style={
                                        styles.formGroup
                                    }
                                >
                                    <label
                                        style={
                                            styles.label
                                        }
                                    >
                                        Scheme Name
                                    </label>

                                    <input
                                        name="schemeName"
                                        value={
                                            form.schemeName
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        required
                                        style={
                                            styles.input
                                        }
                                        placeholder="Bulk Purchase Offer"
                                    />
                                </div>

                                {/* PRODUCT */}

                                <div
                                    style={
                                        styles.formGroup
                                    }
                                >
                                    <label
                                        style={
                                            styles.label
                                        }
                                    >
                                        Product
                                    </label>

                                    <select
                                        name="productId"
                                        value={
                                            form.productId
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        required
                                        style={
                                            styles.input
                                        }
                                    >
                                        <option value="">
                                            Select Product
                                        </option>

                                        {products.map(
                                            (product) => (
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

                                {/* MINIMUM QUANTITY */}

                                <div
                                    style={
                                        styles.formGroup
                                    }
                                >
                                    <label
                                        style={
                                            styles.label
                                        }
                                    >
                                        Minimum Quantity
                                    </label>

                                    <input
                                        type="number"
                                        name="minimumQuantity"
                                        value={
                                            form.minimumQuantity
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        min="1"
                                        required
                                        style={
                                            styles.input
                                        }
                                    />
                                </div>

                                {/* DISCOUNT */}

                                <div
                                    style={
                                        styles.formGroup
                                    }
                                >
                                    <label
                                        style={
                                            styles.label
                                        }
                                    >
                                        Discount Percentage
                                    </label>

                                    <input
                                        type="number"
                                        name="discountPercentage"
                                        value={
                                            form.discountPercentage
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        min="0"
                                        max="100"
                                        step="0.01"
                                        required
                                        style={
                                            styles.input
                                        }
                                        placeholder="10.00"
                                    />
                                </div>

                                {/* BUDGET */}

                                <div
                                    style={
                                        styles.formGroup
                                    }
                                >
                                    <label
                                        style={
                                            styles.label
                                        }
                                    >
                                        Budget
                                    </label>

                                    <input
                                        type="number"
                                        name="budget"
                                        value={
                                            form.budget
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        min="0"
                                        step="0.01"
                                        required
                                        style={
                                            styles.input
                                        }
                                        placeholder="50000.00"
                                    />
                                </div>

                                {/* START DATE */}

                                <div
                                    style={
                                        styles.formGroup
                                    }
                                >
                                    <label
                                        style={
                                            styles.label
                                        }
                                    >
                                        Start Date
                                    </label>

                                    <input
                                        type="date"
                                        name="startDate"
                                        value={
                                            form.startDate
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        required
                                        style={
                                            styles.input
                                        }
                                    />
                                </div>

                                {/* END DATE */}

                                <div
                                    style={
                                        styles.formGroup
                                    }
                                >
                                    <label
                                        style={
                                            styles.label
                                        }
                                    >
                                        End Date
                                    </label>

                                    <input
                                        type="date"
                                        name="endDate"
                                        value={
                                            form.endDate
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        required
                                        style={
                                            styles.input
                                        }
                                    />
                                </div>

                                {/* ACTIVE */}

                                <div
                                    style={{
                                        ...styles.formGroup,
                                        justifyContent:
                                            "center",
                                    }}
                                >

                                    <label
                                        style={
                                            styles.checkboxLabel
                                        }
                                    >

                                        <input
                                            type="checkbox"
                                            name="active"
                                            checked={
                                                form.active
                                            }
                                            onChange={
                                                handleChange
                                            }
                                        />

                                        Active Scheme

                                    </label>

                                </div>

                            </div>

                            {/* MODAL ACTIONS */}

                            <div
                                style={
                                    styles.modalActions
                                }
                            >

                                <button
                                    type="button"
                                    style={
                                        styles.secondaryButton
                                    }
                                    onClick={() =>
                                        setShowForm(
                                            false
                                        )
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    style={
                                        styles.primaryButton
                                    }
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : "Create Scheme"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

            {/* ================================================= */}
            {/* VIEW SCHEME MODAL */}
            {/* EVERYONE */}
            {/* ================================================= */}

            {selectedScheme && (

                <div style={styles.modalOverlay}>

                    <div style={styles.modal}>

                        <div style={styles.modalHeader}>

                            <div>

                                <h2
                                    style={
                                        styles.modalTitle
                                    }
                                >
                                    Scheme Details
                                </h2>

                                <p
                                    style={
                                        styles.modalSubtitle
                                    }
                                >
                                    Scheme #
                                    {
                                        selectedScheme.id
                                    }
                                </p>

                            </div>

                            <button
                                style={
                                    styles.closeButton
                                }
                                onClick={() =>
                                    setSelectedScheme(
                                        null
                                    )
                                }
                            >
                                ×
                            </button>

                        </div>

                        <div
                            style={
                                styles.detailsGrid
                            }
                        >

                            <div>
                                <span
                                    style={
                                        styles.detailLabel
                                    }
                                >
                                    Scheme Name
                                </span>

                                <strong>
                                    {
                                        selectedScheme.schemeName
                                    }
                                </strong>
                            </div>

                            <div>
                                <span
                                    style={
                                        styles.detailLabel
                                    }
                                >
                                    Product
                                </span>

                                <strong>
                                    {
                                        selectedScheme.productName
                                    }
                                </strong>
                            </div>

                            <div>
                                <span
                                    style={
                                        styles.detailLabel
                                    }
                                >
                                    Minimum Quantity
                                </span>

                                <strong>
                                    {
                                        selectedScheme.minimumQuantity
                                    }
                                </strong>
                            </div>

                            <div>
                                <span
                                    style={
                                        styles.detailLabel
                                    }
                                >
                                    Discount
                                </span>

                                <strong>
                                    {Number(
                                        selectedScheme.discountPercentage ||
                                        0
                                    ).toFixed(2)}
                                    %
                                </strong>
                            </div>

                            <div>
                                <span
                                    style={
                                        styles.detailLabel
                                    }
                                >
                                    Budget
                                </span>

                                <strong>
                                    {formatMoney(
                                        selectedScheme.budget
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span
                                    style={
                                        styles.detailLabel
                                    }
                                >
                                    Used Budget
                                </span>

                                <strong>
                                    {formatMoney(
                                        selectedScheme.usedBudget
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span
                                    style={
                                        styles.detailLabel
                                    }
                                >
                                    Start Date
                                </span>

                                <strong>
                                    {formatDate(
                                        selectedScheme.startDate
                                    )}
                                </strong>
                            </div>

                            <div>
                                <span
                                    style={
                                        styles.detailLabel
                                    }
                                >
                                    End Date
                                </span>

                                <strong>
                                    {formatDate(
                                        selectedScheme.endDate
                                    )}
                                </strong>
                            </div>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
}

// =============================================================
// STYLES
// =============================================================

const styles = {

    page: {
        padding: "28px",
        background: "#f8fafc",
        minHeight: "100vh",
    },

    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "24px",
    },

    title: {
        margin: 0,
        fontSize: "28px",
        fontWeight: "700",
        color: "#0f172a",
    },

    subtitle: {
        margin: "6px 0 0",
        color: "#64748b",
        fontSize: "14px",
    },

    primaryButton: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        border: "none",
        borderRadius: "8px",
        padding: "11px 16px",
        background: "#2563eb",
        color: "white",
        fontWeight: "600",
        cursor: "pointer",
    },

    secondaryButton: {
        border: "1px solid #cbd5e1",
        borderRadius: "8px",
        padding: "11px 16px",
        background: "white",
        color: "#334155",
        fontWeight: "600",
        cursor: "pointer",
    },

    successMessage: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "12px 16px",
        borderRadius: "8px",
        background: "#dcfce7",
        color: "#166534",
        marginBottom: "18px",
    },

    errorMessage: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "12px 16px",
        borderRadius: "8px",
        background: "#fee2e2",
        color: "#991b1b",
        marginBottom: "18px",
    },

    statsGrid: {
        display: "grid",
        gridTemplateColumns:
            "repeat(3, 1fr)",
        gap: "16px",
        marginBottom: "20px",
    },

    statCard: {
        background: "white",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        padding: "20px",
    },

    statLabel: {
        fontSize: "13px",
        color: "#64748b",
        marginBottom: "8px",
    },

    statValue: {
        fontSize: "26px",
        fontWeight: "700",
        color: "#0f172a",
    },

    card: {
        background: "white",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        overflow: "hidden",
    },

    toolbar: {
        padding: "16px",
        borderBottom:
            "1px solid #e2e8f0",
    },

    searchBox: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        border: "1px solid #cbd5e1",
        borderRadius: "8px",
        padding: "0 12px",
        maxWidth: "360px",
    },

    searchInput: {
        border: "none",
        outline: "none",
        padding: "11px 0",
        width: "100%",
        fontSize: "14px",
    },

    tableWrapper: {
        overflowX: "auto",
    },

    table: {
        width: "100%",
        borderCollapse: "collapse",
    },

    th: {
        textAlign: "left",
        padding: "14px 16px",
        background: "#f8fafc",
        color: "#475569",
        fontSize: "12px",
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        whiteSpace: "nowrap",
    },

    td: {
        padding: "15px 16px",
        borderTop:
            "1px solid #e2e8f0",
        color: "#334155",
        fontSize: "14px",
        whiteSpace: "nowrap",
    },

    dateTo: {
        color: "#94a3b8",
        fontSize: "12px",
        marginTop: "3px",
    },

    status: {
        display: "inline-block",
        padding: "5px 9px",
        borderRadius: "999px",
        fontSize: "11px",
        fontWeight: "700",
    },

    activeStatus: {
        background: "#dcfce7",
        color: "#166534",
    },

    inactiveStatus: {
        background: "#e2e8f0",
        color: "#475569",
    },

    actions: {
        display: "flex",
        gap: "6px",
    },

    iconButton: {
        width: "34px",
        height: "34px",
        border:
            "1px solid #cbd5e1",
        background: "white",
        borderRadius: "7px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#475569",
    },

    deleteButton: {
        width: "34px",
        height: "34px",
        border:
            "1px solid #fecaca",
        background: "#fff",
        borderRadius: "7px",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#dc2626",
    },

    empty: {
        textAlign: "center",
        padding: "40px",
        color: "#64748b",
    },

    modalOverlay: {
        position: "fixed",
        inset: 0,
        background:
            "rgba(15, 23, 42, 0.45)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        zIndex: 1000,
    },

    modal: {
        background: "white",
        borderRadius: "14px",
        width: "100%",
        maxWidth: "760px",
        maxHeight: "90vh",
        overflowY: "auto",
        boxShadow:
            "0 20px 50px rgba(0,0,0,0.2)",
    },

    modalHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        padding: "22px 24px",
        borderBottom:
            "1px solid #e2e8f0",
    },

    modalTitle: {
        margin: 0,
        fontSize: "20px",
        color: "#0f172a",
    },

    modalSubtitle: {
        margin: "5px 0 0",
        color: "#64748b",
        fontSize: "13px",
    },

    closeButton: {
        border: "none",
        background: "transparent",
        fontSize: "28px",
        color: "#64748b",
        cursor: "pointer",
        lineHeight: 1,
    },

    formGrid: {
        display: "grid",
        gridTemplateColumns:
            "1fr 1fr",
        gap: "18px",
        padding: "24px",
    },

    formGroup: {
        display: "flex",
        flexDirection: "column",
        gap: "7px",
    },

    label: {
        fontSize: "13px",
        fontWeight: "600",
        color: "#334155",
    },

    input: {
        width: "100%",
        boxSizing: "border-box",
        padding: "11px 12px",
        border:
            "1px solid #cbd5e1",
        borderRadius: "8px",
        outline: "none",
        fontSize: "14px",
        background: "white",
    },

    checkboxLabel: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "14px",
        color: "#334155",
        cursor: "pointer",
    },

    modalActions: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "10px",
        padding: "18px 24px",
        borderTop:
            "1px solid #e2e8f0",
    },

    detailsGrid: {
        display: "grid",
        gridTemplateColumns:
            "1fr 1fr",
        gap: "20px",
        padding: "24px",
    },

    detailLabel: {
        display: "block",
        fontSize: "12px",
        color: "#64748b",
        marginBottom: "5px",
    },

    loading: {
        padding: "40px",
        textAlign: "center",
        color: "#64748b",
    },
};