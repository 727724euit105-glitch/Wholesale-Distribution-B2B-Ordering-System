import { useEffect, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Package,
    AlertTriangle,
    CheckCircle,
    XCircle,
} from "lucide-react";

import inventoryApi from "../api/inventoryApi";
import productApi from "../api/productApi";

const emptyForm = {
    productId: "",
    currentStock: "",
    minimumStock: "",
};

function Inventory() {
    const [inventory, setInventory] = useState([]);
    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchKeyword, setSearchKeyword] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadInventory();
        loadProducts();
    }, []);

    const loadInventory = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await inventoryApi.getAll();

            setInventory(
                Array.isArray(data) ? data : []
            );
        } catch (err) {
            console.error(
                "FAILED TO LOAD INVENTORY:",
                err
            );

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                err.message ||
                "Failed to load inventory."
            );

            setInventory([]);
        } finally {
            setLoading(false);
        }
    };

    const loadProducts = async () => {
        try {
            const data = await productApi.getAll(
                0,
                100,
                "id",
                "asc"
            );

            setProducts(
                Array.isArray(data?.content)
                    ? data.content
                    : Array.isArray(data)
                        ? data
                        : []
            );
        } catch (err) {
            console.error(
                "FAILED TO LOAD PRODUCTS:",
                err
            );

            setError(
                "Failed to load products for inventory."
            );
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const validateForm = () => {
        if (!form.productId) {
            return "Please select a product.";
        }

        if (form.currentStock === "") {
            return "Current stock is required.";
        }

        if (Number(form.currentStock) < 0) {
            return "Current stock cannot be negative.";
        }

        if (form.minimumStock === "") {
            return "Minimum stock is required.";
        }

        if (Number(form.minimumStock) < 0) {
            return "Minimum stock cannot be negative.";
        }

        return "";
    };

    const openAddForm = () => {
        setEditingId(null);
        setForm({ ...emptyForm });
        setFormError("");
        setShowForm(true);
    };

    const openEditForm = (item) => {
        const product = products.find(
            (p) =>
                p.productName === item.productName
        );

        setEditingId(item.id);

        setForm({
            productId: product?.id
                ? String(product.id)
                : "",
            currentStock:
                item.currentStock !== null &&
                item.currentStock !== undefined
                    ? String(item.currentStock)
                    : "",
            minimumStock:
                item.minimumStock !== null &&
                item.minimumStock !== undefined
                    ? String(item.minimumStock)
                    : "",
        });

        setFormError("");
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationError =
            validateForm();

        if (validationError) {
            setFormError(validationError);
            return;
        }

        try {
            setSaving(true);
            setFormError("");

            const payload = {
                productId: Number(
                    form.productId
                ),
                currentStock: Number(
                    form.currentStock
                ),
                minimumStock: Number(
                    form.minimumStock
                ),
            };

            if (editingId) {
                await inventoryApi.update(
                    editingId,
                    payload
                );
            } else {
                await inventoryApi.create(
                    payload
                );
            }

            setShowForm(false);
            setEditingId(null);
            setForm({ ...emptyForm });

            await loadInventory();
        } catch (err) {
            console.error(
                "FAILED TO SAVE INVENTORY:",
                err
            );

            setFormError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to save inventory."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (item) => {
        const confirmed =
            window.confirm(
                `Are you sure you want to delete inventory for "${item.productName}"?`
            );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await inventoryApi.remove(
                item.id
            );

            await loadInventory();
        } catch (err) {
            console.error(
                "FAILED TO DELETE INVENTORY:",
                err
            );

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to delete inventory."
            );
        }
    };

    const formatDate = (date) => {
        if (!date) {
            return "-";
        }

        return new Date(date).toLocaleString(
            "en-IN"
        );
    };

    const getStatusClass = (status) => {
        switch (status) {
            case "IN_STOCK":
                return "stock-status in-stock";

            case "LOW_STOCK":
                return "stock-status low-stock";

            case "OUT_OF_STOCK":
                return "stock-status out-of-stock";

            default:
                return "stock-status";
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case "IN_STOCK":
                return "In Stock";

            case "LOW_STOCK":
                return "Low Stock";

            case "OUT_OF_STOCK":
                return "Out of Stock";

            default:
                return status || "-";
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "IN_STOCK":
                return <CheckCircle size={15} />;

            case "LOW_STOCK":
                return <AlertTriangle size={15} />;

            case "OUT_OF_STOCK":
                return <XCircle size={15} />;

            default:
                return null;
        }
    };

    const filteredInventory =
        inventory.filter((item) => {
            const matchesSearch =
                !searchKeyword.trim() ||
                item.productName
                    ?.toLowerCase()
                    .includes(
                        searchKeyword
                            .trim()
                            .toLowerCase()
                    );

            const matchesStatus =
                !statusFilter ||
                item.stockStatus ===
                statusFilter;

            return (
                matchesSearch &&
                matchesStatus
            );
        });

    const totalItems = inventory.length;

    const inStockCount =
        inventory.filter(
            (item) =>
                item.stockStatus ===
                "IN_STOCK"
        ).length;

    const lowStockCount =
        inventory.filter(
            (item) =>
                item.stockStatus ===
                "LOW_STOCK"
        ).length;

    const outOfStockCount =
        inventory.filter(
            (item) =>
                item.stockStatus ===
                "OUT_OF_STOCK"
        ).length;

    return (
        <div className="page-container">

            <div className="page-header">
                <div>
                    <h1>Inventory</h1>
                    <p>
                        Manage warehouse stock
                        and monitor stock levels
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={openAddForm}
                >
                    <Plus size={18} />
                    Add Inventory
                </button>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <div className="stats-row">

                <div className="stat-card">
                    <div className="stat-icon">
                        <Package size={22} />
                    </div>

                    <div>
                        <span>
                            Total Items
                        </span>

                        <strong>
                            {totalItems}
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
                            In Stock
                        </span>

                        <strong>
                            {inStockCount}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <AlertTriangle
                            size={22}
                        />
                    </div>

                    <div>
                        <span>
                            Low Stock
                        </span>

                        <strong>
                            {lowStockCount}
                        </strong>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <XCircle size={22} />
                    </div>

                    <div>
                        <span>
                            Out of Stock
                        </span>

                        <strong>
                            {outOfStockCount}
                        </strong>
                    </div>
                </div>

            </div>

            <div className="search-bar">

                <Search size={18} />

                <input
                    type="text"
                    placeholder="Search product..."
                    value={searchKeyword}
                    onChange={(e) =>
                        setSearchKeyword(
                            e.target.value
                        )
                    }
                />

                <select
                    value={statusFilter}
                    onChange={(e) =>
                        setStatusFilter(
                            e.target.value
                        )
                    }
                    className="status-filter"
                >
                    <option value="">
                        All Status
                    </option>

                    <option value="IN_STOCK">
                        In Stock
                    </option>

                    <option value="LOW_STOCK">
                        Low Stock
                    </option>

                    <option value="OUT_OF_STOCK">
                        Out of Stock
                    </option>
                </select>

                {(searchKeyword ||
                    statusFilter) && (
                    <button
                        className="icon-button"
                        onClick={() => {
                            setSearchKeyword("");
                            setStatusFilter("");
                        }}
                        title="Clear filters"
                    >
                        <X size={18} />
                    </button>
                )}

            </div>

            <div className="table-card">

                {loading ? (
                    <div className="loading-state">
                        Loading inventory...
                    </div>
                ) : filteredInventory.length ===
                0 ? (
                    <div className="empty-state">
                        <Package size={40} />

                        <h3>
                            No inventory found
                        </h3>

                        <p>
                            Add inventory or change
                            your search/filter.
                        </p>
                    </div>
                ) : (
                    <div className="table-wrapper">

                        <table className="data-table">

                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>
                                    Product
                                </th>
                                <th>
                                    Current Stock
                                </th>
                                <th>
                                    Minimum Stock
                                </th>
                                <th>
                                    Status
                                </th>
                                <th>
                                    Last Updated
                                </th>
                                <th>
                                    Actions
                                </th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredInventory.map(
                                (item) => (
                                    <tr
                                        key={
                                            item.id
                                        }
                                    >
                                        <td>
                                            #
                                            {
                                                item.id
                                            }
                                        </td>

                                        <td>
                                            <div className="primary-text">
                                                {
                                                    item.productName
                                                }
                                            </div>
                                        </td>

                                        <td>
                                            <strong>
                                                {
                                                    item.currentStock
                                                }
                                            </strong>
                                        </td>

                                        <td>
                                            {
                                                item.minimumStock
                                            }
                                        </td>

                                        <td>
                                                <span
                                                    className={getStatusClass(
                                                        item.stockStatus
                                                    )}
                                                >
                                                    {
                                                        getStatusIcon(
                                                            item.stockStatus
                                                        )
                                                    }

                                                    {getStatusLabel(
                                                        item.stockStatus
                                                    )}
                                                </span>
                                        </td>

                                        <td>
                                            {
                                                formatDate(
                                                    item.lastUpdated
                                                )
                                            }
                                        </td>

                                        <td>
                                            <div className="action-buttons">

                                                <button
                                                    className="icon-button"
                                                    title="Edit"
                                                    onClick={() =>
                                                        openEditForm(
                                                            item
                                                        )
                                                    }
                                                >
                                                    <Pencil
                                                        size={
                                                            17
                                                        }
                                                    />
                                                </button>

                                                <button
                                                    className="icon-button danger"
                                                    title="Delete"
                                                    onClick={() =>
                                                        handleDelete(
                                                            item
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

            {/* ADD / EDIT INVENTORY MODAL */}

            {showForm && (
                <div className="modal-overlay">

                    <div className="modal">

                        <div className="modal-header">

                            <div>
                                <h2>
                                    {editingId
                                        ? "Edit Inventory"
                                        : "Add Inventory"}
                                </h2>

                                <p>
                                    Enter stock
                                    information
                                </p>
                            </div>

                            <button
                                className="icon-button"
                                onClick={() =>
                                    setShowForm(false)
                                }
                            >
                                <X size={20} />
                            </button>

                        </div>

                        {formError && (
                            <div className="error-message">
                                {formError}
                            </div>
                        )}

                        <form
                            className="form-grid"
                            onSubmit={
                                handleSubmit
                            }
                        >

                            <div className="form-group full-width">
                                <label>
                                    Product *
                                </label>

                                <select
                                    name="productId"
                                    value={
                                        form.productId
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    disabled={
                                        saving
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

                            <div className="form-group">
                                <label>
                                    Current Stock *
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    name="currentStock"
                                    value={
                                        form.currentStock
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    disabled={
                                        saving
                                    }
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Minimum Stock *
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    name="minimumStock"
                                    value={
                                        form.minimumStock
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    disabled={
                                        saving
                                    }
                                />
                            </div>

                            <div className="form-actions">

                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() =>
                                        setShowForm(
                                            false
                                        )
                                    }
                                    disabled={
                                        saving
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={
                                        saving
                                    }
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Inventory"
                                            : "Add Inventory"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}

export default Inventory;