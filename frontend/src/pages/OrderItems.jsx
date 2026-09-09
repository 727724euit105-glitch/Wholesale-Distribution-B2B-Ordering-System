import { useEffect, useMemo, useState } from "react";
import {
    Eye,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
    Package,
} from "lucide-react";

import orderItemApi from "../api/orderItemApi";
import productApi from "../api/productApi";
import orderApi from "../api/orderApi";

const EMPTY_FORM = {
    orderId: "",
    productId: "",
    quantity: 1,
};

export default function OrderItems() {
    const [items, setItems] = useState([]);
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState(EMPTY_FORM);
    const [viewItem, setViewItem] = useState(null);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [itemData, productData, orderData] =
                await Promise.all([
                    orderItemApi.getAll(),
                    productApi.getAll(0, 100),
                    orderApi.getAll(0, 100),
                ]);

            setItems(Array.isArray(itemData) ? itemData : []);

            const productList =
                productData?.content ||
                (Array.isArray(productData)
                    ? productData
                    : []);

            const orderList =
                orderData?.content ||
                (Array.isArray(orderData)
                    ? orderData
                    : []);

            setProducts(productList);
            setOrders(orderList);
        } catch (err) {
            console.error("ORDER ITEMS LOAD ERROR:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load order items."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredItems = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) {
            return items;
        }

        return items.filter((item) =>
            item.productName
                ?.toLowerCase()
                .includes(keyword)
        );
    }, [items, search]);

    const totalGross = items.reduce(
        (sum, item) =>
            sum + Number(item.grossSubtotal || 0),
        0
    );

    const totalDiscount = items.reduce(
        (sum, item) =>
            sum + Number(item.discountAmount || 0),
        0
    );

    const totalNet = items.reduce(
        (sum, item) =>
            sum + Number(item.subtotal || 0),
        0
    );

    const openAddForm = () => {
        setEditingId(null);
        setForm(EMPTY_FORM);
        setError("");
        setShowForm(true);
    };

    const openEditForm = (item) => {
        /*
         * Response DTO does not contain orderId/productId.
         * We can identify the product by productName.
         *
         * Order ID is therefore requested from the user
         * when editing.
         */
        const matchingProduct = products.find(
            (product) =>
                product.productName === item.productName
        );

        setEditingId(item.id);

        setForm({
            orderId: "",
            productId: matchingProduct?.id || "",
            quantity: item.quantity || 1,
        });

        setError("");
        setShowForm(true);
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

        if (!form.orderId) {
            setError("Order ID is required.");
            return;
        }

        if (!form.productId) {
            setError("Product is required.");
            return;
        }

        if (!form.quantity || Number(form.quantity) <= 0) {
            setError("Quantity must be greater than 0.");
            return;
        }

        try {
            setError("");

            const payload = {
                orderId: Number(form.orderId),
                productId: Number(form.productId),
                quantity: Number(form.quantity),
            };

            if (editingId) {
                await orderItemApi.update(
                    editingId,
                    payload
                );
            } else {
                await orderItemApi.create(payload);
            }

            closeForm();
            await loadData();
        } catch (err) {
            console.error("ORDER ITEM SAVE ERROR:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data ||
                "Failed to save order item."
            );
        }
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this order item?"
        );

        if (!confirmed) return;

        try {
            setError("");

            await orderItemApi.remove(id);
            await loadData();
        } catch (err) {
            console.error(
                "ORDER ITEM DELETE ERROR:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Failed to delete order item."
            );
        }
    };

    const formatCurrency = (value) => {
        return `₹${Number(value || 0).toFixed(2)}`;
    };

    return (
        <div className="page-container">

            {/* HEADER */}
            <div className="page-header">
                <div>
                    <h1>Order Items</h1>
                    <p>
                        Manage products and quantities within orders
                    </p>
                </div>

                <button
                    className="primary-btn"
                    onClick={openAddForm}
                >
                    <Plus size={18} />
                    Add Order Item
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
                        <Package size={22} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Total Items
                        </div>

                        <div className="stat-value">
                            {items.length}
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Package size={22} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Gross Amount
                        </div>

                        <div className="stat-value">
                            {formatCurrency(totalGross)}
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Package size={22} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Discount
                        </div>

                        <div className="stat-value">
                            {formatCurrency(totalDiscount)}
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Package size={22} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Net Amount
                        </div>

                        <div className="stat-value">
                            {formatCurrency(totalNet)}
                        </div>
                    </div>
                </div>

            </div>

            {/* TABLE */}
            <div className="content-card">

                <div className="table-toolbar">

                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search by product..."
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                        />
                    </div>

                </div>

                {loading ? (
                    <div className="empty-state">
                        Loading order items...
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="empty-state">
                        No order items found.
                    </div>
                ) : (
                    <div className="table-container">

                        <table className="data-table">

                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Unit Price</th>
                                <th>Gross</th>
                                <th>Discount</th>
                                <th>Subtotal</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>

                            {filteredItems.map((item) => (
                                <tr key={item.id}>

                                    <td>
                                        #{item.id}
                                    </td>

                                    <td>
                                        <strong>
                                            {item.productName}
                                        </strong>
                                    </td>

                                    <td>
                                        {item.quantity}
                                    </td>

                                    <td>
                                        {formatCurrency(
                                            item.unitPrice
                                        )}
                                    </td>

                                    <td>
                                        {formatCurrency(
                                            item.grossSubtotal
                                        )}
                                    </td>

                                    <td>
                                        {formatCurrency(
                                            item.discountAmount
                                        )}
                                    </td>

                                    <td>
                                        <strong>
                                            {formatCurrency(
                                                item.subtotal
                                            )}
                                        </strong>
                                    </td>

                                    <td>
                                        <div className="action-buttons">

                                            <button
                                                className="icon-btn"
                                                title="View"
                                                onClick={() =>
                                                    setViewItem(
                                                        item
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
                                                        item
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
                                                        item.id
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
                                        ? "Edit Order Item"
                                        : "Add Order Item"}
                                </h2>

                                <p>
                                    Enter order item details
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
                                    Order
                                </label>

                                <select
                                    name="orderId"
                                    value={form.orderId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select order
                                    </option>

                                    {orders.map((order) => (
                                        <option
                                            key={order.id}
                                            value={order.id}
                                        >
                                            #{order.id} —{" "}
                                            {order.dealerName ||
                                                "Order"}{" "}
                                            —{" "}
                                            {order.status}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>
                                    Product
                                </label>

                                <select
                                    name="productId"
                                    value={form.productId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select product
                                    </option>

                                    {products.map((product) => (
                                        <option
                                            key={product.id}
                                            value={product.id}
                                        >
                                            #{product.id} —{" "}
                                            {
                                                product.productName
                                            }
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>
                                    Quantity
                                </label>

                                <input
                                    type="number"
                                    name="quantity"
                                    min="1"
                                    value={form.quantity}
                                    onChange={handleChange}
                                    required
                                />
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
                                        ? "Update Item"
                                        : "Create Item"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

            {/* VIEW MODAL */}
            {viewItem && (
                <div className="modal-overlay">

                    <div className="modal">

                        <div className="modal-header">

                            <div>
                                <h2>
                                    Order Item Details
                                </h2>

                                <p>
                                    Item #{viewItem.id}
                                </p>
                            </div>

                            <button
                                className="modal-close"
                                onClick={() =>
                                    setViewItem(null)
                                }
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <div className="details-grid">

                            <div className="detail-item">
                                <span>ID</span>
                                <strong>
                                    #{viewItem.id}
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>Product</span>
                                <strong>
                                    {viewItem.productName}
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>Quantity</span>
                                <strong>
                                    {viewItem.quantity}
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>Unit Price</span>
                                <strong>
                                    {formatCurrency(
                                        viewItem.unitPrice
                                    )}
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>Gross Subtotal</span>
                                <strong>
                                    {formatCurrency(
                                        viewItem.grossSubtotal
                                    )}
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>Discount</span>
                                <strong>
                                    {formatCurrency(
                                        viewItem.discountAmount
                                    )}
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>Subtotal</span>
                                <strong>
                                    {formatCurrency(
                                        viewItem.subtotal
                                    )}
                                </strong>
                            </div>

                        </div>

                        <div className="modal-actions">

                            <button
                                className="secondary-btn"
                                onClick={() =>
                                    setViewItem(null)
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