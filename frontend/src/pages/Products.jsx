import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Package,
    X,
} from "lucide-react";

import productApi from "../api/productApi";
import { useAuth } from "../context/AuthContext";

const Products = () => {
    const { user } = useAuth();

    // =========================================================
    // PRODUCT PERMISSIONS
    // ADMIN + SALESPERSON = MANAGE PRODUCTS
    // DEALER = VIEW ONLY
    // =========================================================

    const canManageProducts =
        user?.role === "ADMIN" ||
        user?.role === "SALESPERSON";

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const [form, setForm] = useState({
        productName: "",
        category: "",
        brand: "",
        packSize: "",
        hsnCode: "",
        gstRate: "",
        price: "",
        description: "",
    });

    // =========================================================
    // LOAD PRODUCTS
    // =========================================================

    const loadProducts = async () => {
        try {
            setLoading(true);

            const data = await productApi.getAll(
                page,
                10,
                "id",
                "asc"
            );

            setProducts(data.content || []);
            setTotalPages(data.totalPages || 0);
        } catch (error) {
            console.error("Failed to load products:", error);

            const message =
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Failed to load products.";

            alert(message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, [page]);

    // =========================================================
    // SEARCH / FILTER
    // =========================================================

    const filteredProducts = useMemo(() => {
        const searchTerm = search.trim().toLowerCase();

        if (!searchTerm) {
            return products;
        }

        return products.filter((product) => {
            const productName =
                String(product.productName || "").toLowerCase();

            const brand =
                String(product.brand || "").toLowerCase();

            const category =
                String(product.category || "").toLowerCase();

            const packSize =
                String(product.packSize || "").toLowerCase();

            const hsnCode =
                String(product.hsnCode || "").toLowerCase();

            return (
                productName.includes(searchTerm) ||
                brand.includes(searchTerm) ||
                category.includes(searchTerm) ||
                packSize.includes(searchTerm) ||
                hsnCode.includes(searchTerm)
            );
        });
    }, [products, search]);

    // =========================================================
    // SEARCH
    // =========================================================

    const handleSearch = () => {
        setPage(0);
    };

    const handleClearSearch = () => {
        setSearch("");
        setPage(0);
    };

    // =========================================================
    // FORM CHANGE
    // =========================================================

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // =========================================================
    // CREATE MODAL
    // =========================================================

    const openCreateModal = () => {
        if (!canManageProducts) {
            return;
        }

        setEditingProduct(null);

        setForm({
            productName: "",
            category: "",
            brand: "",
            packSize: "",
            hsnCode: "",
            gstRate: "",
            price: "",
            description: "",
        });

        setShowModal(true);
    };

    // =========================================================
    // EDIT MODAL
    // =========================================================

    const openEditModal = (product) => {
        if (!canManageProducts) {
            return;
        }

        setEditingProduct(product);

        setForm({
            productName: product.productName || "",
            category: product.category || "",
            brand: product.brand || "",
            packSize: product.packSize || "",
            hsnCode: product.hsnCode || "",
            gstRate: product.gstRate ?? "",
            price: product.price ?? "",
            description: product.description || "",
        });

        setShowModal(true);
    };

    // =========================================================
    // CLOSE MODAL
    // =========================================================

    const closeModal = () => {
        if (!saving) {
            setShowModal(false);
            setEditingProduct(null);
        }
    };

    // =========================================================
    // CREATE / UPDATE
    // =========================================================

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!canManageProducts) {
            return;
        }

        try {
            setSaving(true);

            const payload = {
                productName: form.productName.trim(),
                category: form.category.trim(),
                brand: form.brand.trim(),
                packSize: form.packSize.trim(),
                hsnCode: form.hsnCode.trim(),
                gstRate: Number(form.gstRate),
                price: Number(form.price),
                description: form.description.trim(),
            };

            if (editingProduct) {
                await productApi.update(
                    editingProduct.id,
                    payload
                );
            } else {
                await productApi.create(payload);
            }

            setShowModal(false);
            setEditingProduct(null);

            await loadProducts();
        } catch (error) {
            console.error("Failed to save product:", error);

            const message =
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Failed to save product.";

            alert(message);
        } finally {
            setSaving(false);
        }
    };

    // =========================================================
    // DELETE
    // =========================================================

    const handleDelete = async (id) => {
        if (!canManageProducts) {
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await productApi.remove(id);

            await loadProducts();
        } catch (error) {
            console.error("Failed to delete product:", error);

            const message =
                error.response?.data?.detail ||
                error.response?.data?.message ||
                "Failed to delete product.";

            alert(message);
        }
    };

    // =========================================================
    // RENDER
    // =========================================================

    return (
        <div>
            {/* ================================================= */}
            {/* PAGE HEADER */}
            {/* ================================================= */}

            <div className="page-header">
                <div>
                    <h1>Products</h1>

                    <p>
                        {canManageProducts
                            ? "Manage your wholesale product catalogue."
                            : "View and search the wholesale product catalogue."}
                    </p>
                </div>

                {/* ADMIN + SALESPERSON ONLY */}
                {canManageProducts && (
                    <button
                        className="primary-btn"
                        onClick={openCreateModal}
                    >
                        <Plus size={18} />
                        Add Product
                    </button>
                )}
            </div>

            {/* ================================================= */}
            {/* PRODUCT CARD */}
            {/* ================================================= */}

            <div className="content-card">

                {/* SEARCH */}
                <div className="toolbar">
                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search products..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                    handleSearch();
                                }
                            }}
                        />
                    </div>

                    <button
                        className="secondary-btn"
                        onClick={handleSearch}
                    >
                        Search
                    </button>

                    {search.trim() && (
                        <button
                            className="secondary-btn"
                            onClick={handleClearSearch}
                        >
                            Clear
                        </button>
                    )}
                </div>

                {/* SEARCH INFO */}
                {search.trim() && !loading && (
                    <div
                        style={{
                            marginBottom: "16px",
                            color: "#6b7280",
                            fontSize: "14px",
                        }}
                    >
                        Showing {filteredProducts.length} result
                        {filteredProducts.length !== 1 ? "s" : ""} for{" "}
                        <strong>"{search.trim()}"</strong>
                    </div>
                )}

                {/* LOADING */}
                {loading ? (
                    <div className="empty-state">
                        <Package size={40} />

                        <p>
                            Loading products...
                        </p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="empty-state">
                        <Package size={40} />

                        <h3>
                            No products found
                        </h3>

                        <p>
                            {search.trim()
                                ? `No products match "${search.trim()}".`
                                : "No products available."}
                        </p>
                    </div>
                ) : (
                    /* TABLE */
                    <div className="table-wrapper">
                        <table className="data-table">
                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Product</th>
                                <th>Brand</th>
                                <th>Category</th>
                                <th>Pack Size</th>
                                <th>GST</th>
                                <th>Price</th>

                                {/* ADMIN + SALESPERSON ONLY */}
                                {canManageProducts && (
                                    <th>Actions</th>
                                )}
                            </tr>
                            </thead>

                            <tbody>
                            {filteredProducts.map((product) => (
                                <tr key={product.id}>
                                    <td>
                                        #{product.id}
                                    </td>

                                    <td>
                                        <strong>
                                            {product.productName}
                                        </strong>
                                    </td>

                                    <td>
                                        {product.brand || "-"}
                                    </td>

                                    <td>
                                        {product.category || "-"}
                                    </td>

                                    <td>
                                        {product.packSize || "-"}
                                    </td>

                                    <td>
                                        {product.gstRate != null
                                            ? `${product.gstRate}%`
                                            : "-"}
                                    </td>

                                    <td>
                                        ₹
                                        {product.price != null
                                            ? Number(
                                                product.price
                                            ).toFixed(2)
                                            : "0.00"}
                                    </td>

                                    {/* ================================================= */}
                                    {/* ADMIN + SALESPERSON ONLY */}
                                    {/* ================================================= */}

                                    {canManageProducts && (
                                        <td>
                                            <div className="table-actions">

                                                <button
                                                    className="icon-btn"
                                                    title="Edit"
                                                    onClick={() =>
                                                        openEditModal(
                                                            product
                                                        )
                                                    }
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    className="icon-btn danger"
                                                    title="Delete"
                                                    onClick={() =>
                                                        handleDelete(
                                                            product.id
                                                        )
                                                    }
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* PAGINATION */}
                {!search.trim() && totalPages > 1 && (
                    <div className="pagination">
                        <button
                            className="secondary-btn"
                            disabled={page === 0}
                            onClick={() =>
                                setPage(
                                    (previous) =>
                                        previous - 1
                                )
                            }
                        >
                            Previous
                        </button>

                        <span>
                            Page {page + 1} of {totalPages}
                        </span>

                        <button
                            className="secondary-btn"
                            disabled={
                                page + 1 >= totalPages
                            }
                            onClick={() =>
                                setPage(
                                    (previous) =>
                                        previous + 1
                                )
                            }
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>

            {/* ================================================= */}
            {/* ADD / EDIT MODAL */}
            {/* ADMIN + SALESPERSON ONLY */}
            {/* ================================================= */}

            {canManageProducts && showModal && (
                <div className="modal-overlay">
                    <div className="modal">

                        <div className="modal-header">
                            <div>
                                <h2>
                                    {editingProduct
                                        ? "Edit Product"
                                        : "Add Product"}
                                </h2>

                                <p>
                                    {editingProduct
                                        ? "Update product information."
                                        : "Add a new product to the catalogue."}
                                </p>
                            </div>

                            <button
                                className="close-btn"
                                onClick={closeModal}
                                disabled={saving}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">

                                <div className="form-group">
                                    <label>
                                        Product Name
                                    </label>

                                    <input
                                        name="productName"
                                        value={form.productName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>
                                        Brand
                                    </label>

                                    <input
                                        name="brand"
                                        value={form.brand}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>
                                        Category
                                    </label>

                                    <input
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>
                                        Pack Size
                                    </label>

                                    <input
                                        name="packSize"
                                        value={form.packSize}
                                        onChange={handleChange}
                                        placeholder="e.g. 5 KG"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>
                                        HSN Code
                                    </label>

                                    <input
                                        name="hsnCode"
                                        value={form.hsnCode}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>
                                        GST Rate (%)
                                    </label>

                                    <input
                                        type="number"
                                        step="0.01"
                                        name="gstRate"
                                        value={form.gstRate}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>
                                        Price (₹)
                                    </label>

                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        name="price"
                                        value={form.price}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group full-width">
                                    <label>
                                        Description
                                    </label>

                                    <textarea
                                        name="description"
                                        rows="3"
                                        value={form.description}
                                        onChange={handleChange}
                                    />
                                </div>

                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="secondary-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingProduct
                                            ? "Update Product"
                                            : "Create Product"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Products;