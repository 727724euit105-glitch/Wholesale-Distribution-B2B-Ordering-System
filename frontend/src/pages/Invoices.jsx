import { useEffect, useMemo, useState } from "react";
import {
    Eye,
    FileText,
    RefreshCw,
    Search,
    X,
    Ban,
} from "lucide-react";

import invoiceApi from "../api/invoiceApi";
import orderApi from "../api/orderApi";

const Invoices = () => {
    const [invoices, setInvoices] = useState([]);
    const [orders, setOrders] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [searchTerm, setSearchTerm] = useState("");

    const [showDetailsModal, setShowDetailsModal] =
        useState(false);

    const [selectedInvoice, setSelectedInvoice] =
        useState(null);

    /* =========================================================
       LOAD INVOICES
    ========================================================= */

    const loadInvoices = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await invoiceApi.getAll();

            setInvoices(response || []);
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to load invoices."
            );
        } finally {
            setLoading(false);
        }
    };

    /* =========================================================
       LOAD ORDERS
    ========================================================= */

    const loadOrders = async () => {
        try {
            const response = await orderApi.getAll(
                0,
                100,
                "id",
                "desc"
            );

            setOrders(response.content || []);
        } catch (err) {
            console.error(
                "Failed to load orders:",
                err
            );
        }
    };

    /* =========================================================
       INITIAL LOAD
    ========================================================= */

    useEffect(() => {
        loadInvoices();
        loadOrders();
    }, []);

    /* =========================================================
       SEARCH
    ========================================================= */

    const filteredInvoices = useMemo(() => {
        const keyword =
            searchTerm.trim().toLowerCase();

        if (!keyword) {
            return invoices;
        }

        return invoices.filter((invoice) => {
            return (
                String(
                    invoice.invoiceNumber || ""
                )
                    .toLowerCase()
                    .includes(keyword) ||

                String(invoice.id || "")
                    .toLowerCase()
                    .includes(keyword) ||

                String(invoice.orderId || "")
                    .toLowerCase()
                    .includes(keyword) ||

                String(invoice.dealerName || "")
                    .toLowerCase()
                    .includes(keyword) ||

                String(invoice.status || "")
                    .toLowerCase()
                    .includes(keyword)
            );
        });
    }, [invoices, searchTerm]);

    /* =========================================================
       STATISTICS
    ========================================================= */

    const totalInvoices = invoices.length;

    const generatedInvoices = invoices.filter(
        (invoice) =>
            invoice.status === "GENERATED"
    ).length;

    const cancelledInvoices = invoices.filter(
        (invoice) =>
            invoice.status === "CANCELLED"
    ).length;

    const totalValue = invoices
        .filter(
            (invoice) =>
                invoice.status !== "CANCELLED"
        )
        .reduce(
            (total, invoice) =>
                total +
                Number(invoice.totalAmount || 0),
            0
        );

    /* =========================================================
       FORMAT MONEY
    ========================================================= */

    const formatMoney = (value) => {
        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return "₹0.00";
        }

        const number = Number(value);

        if (Number.isNaN(number)) {
            return "₹0.00";
        }

        return `₹${number.toFixed(2)}`;
    };

    /* =========================================================
       STATUS CLASS
    ========================================================= */

    const getStatusClass = (status) => {
        switch (status) {
            case "GENERATED":
                return "status-badge status-confirmed";

            case "CANCELLED":
                return "status-badge status-cancelled";

            default:
                return "status-badge status-pending";
        }
    };

    /* =========================================================
       GENERATE INVOICE
    ========================================================= */

    const generateInvoice = async (orderId) => {
        if (!orderId) {
            setError("Please select an order.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await invoiceApi.generate(orderId);

            setSuccess(
                `Invoice generated successfully for Order #${orderId}.`
            );

            await loadInvoices();
            await loadOrders();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to generate invoice."
            );
        } finally {
            setSaving(false);
        }
    };

    /* =========================================================
       GENERATE INVOICE USING ORDER SELECTION
    ========================================================= */

    const handleGenerateInvoice = async () => {
        const orderId =
            window.prompt(
                "Enter Order ID to generate invoice:"
            );

        if (!orderId) {
            return;
        }

        const numericOrderId = Number(orderId);

        if (
            Number.isNaN(numericOrderId) ||
            numericOrderId <= 0
        ) {
            setError("Please enter a valid Order ID.");
            return;
        }

        const orderExists = orders.some(
            (order) =>
                Number(order.id) === numericOrderId
        );

        if (!orderExists) {
            setError(
                `Order #${numericOrderId} was not found.`
            );
            return;
        }

        await generateInvoice(numericOrderId);
    };

    /* =========================================================
       VIEW INVOICE DETAILS
    ========================================================= */

    const openInvoiceDetails = async (invoice) => {
        try {
            setError("");
            setSuccess("");

            const response =
                await invoiceApi.getById(
                    invoice.id
                );

            setSelectedInvoice(response);
            setShowDetailsModal(true);
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to load invoice details."
            );
        }
    };

    /* =========================================================
       CANCEL INVOICE
    ========================================================= */

    const cancelInvoice = async (invoice) => {
        if (invoice.status === "CANCELLED") {
            setError(
                "This invoice is already cancelled."
            );
            return;
        }

        const confirmed = window.confirm(
            `Cancel invoice ${invoice.invoiceNumber}?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const updated =
                await invoiceApi.cancel(
                    invoice.id
                );

            setSuccess(
                `Invoice ${invoice.invoiceNumber} cancelled successfully.`
            );

            setSelectedInvoice(updated);

            await loadInvoices();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to cancel invoice."
            );
        } finally {
            setSaving(false);
        }
    };

    /* =========================================================
       CLOSE DETAILS
    ========================================================= */

    const closeDetailsModal = () => {
        setShowDetailsModal(false);
        setSelectedInvoice(null);
    };

    /* =========================================================
       RENDER
    ========================================================= */

    return (
        <div className="invoices-page">

            {/* =================================================
                PAGE HEADER
            ================================================= */}

            <div className="page-header">

                <div>

                    <h1>Invoices</h1>

                    <p>
                        Generate, view and manage dealer
                        invoices.
                    </p>

                </div>

                <div className="page-header-actions">

                    <button
                        type="button"
                        className="secondary-btn"
                        onClick={loadInvoices}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />

                        {loading
                            ? "Refreshing..."
                            : "Refresh"}
                    </button>

                    <button
                        type="button"
                        className="primary-btn"
                        onClick={
                            handleGenerateInvoice
                        }
                        disabled={saving}
                    >
                        <FileText size={18} />

                        Generate Invoice
                    </button>

                </div>

            </div>

            {/* =================================================
                ALERTS
            ================================================= */}

            {error && (
                <div className="alert error-alert">

                    <span>{error}</span>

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

                    <span>{success}</span>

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
                STATISTICS
            ================================================= */}

            <div className="stats-grid">

                <div className="stat-card">

                    <span className="stat-label">
                        Total Invoices
                    </span>

                    <strong className="stat-value">
                        {totalInvoices}
                    </strong>

                </div>

                <div className="stat-card">

                    <span className="stat-label">
                        Generated
                    </span>

                    <strong className="stat-value">
                        {generatedInvoices}
                    </strong>

                </div>

                <div className="stat-card">

                    <span className="stat-label">
                        Cancelled
                    </span>

                    <strong className="stat-value">
                        {cancelledInvoices}
                    </strong>

                </div>

                <div className="stat-card">

                    <span className="stat-label">
                        Total Invoice Value
                    </span>

                    <strong className="stat-value">
                        {formatMoney(totalValue)}
                    </strong>

                </div>

            </div>

            {/* =================================================
                INVOICE TABLE
            ================================================= */}

            <div className="content-card">

                <div className="table-toolbar">

                    <div className="search-box">

                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search invoice, order, dealer or status..."
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(
                                    event.target.value
                                )
                            }
                        />

                    </div>

                </div>

                {loading ? (
                    <div className="empty-state">
                        Loading invoices...
                    </div>
                ) : filteredInvoices.length === 0 ? (
                    <div className="empty-state">

                        <h3>
                            No invoices found
                        </h3>

                        <p>
                            Generate an invoice from
                            an order to get started.
                        </p>

                    </div>
                ) : (
                    <div className="table-wrapper">

                        <table className="data-table">

                            <thead>

                            <tr>

                                <th>
                                    Invoice
                                </th>

                                <th>
                                    Order
                                </th>

                                <th>
                                    Dealer
                                </th>

                                <th>
                                    Invoice Date
                                </th>

                                <th>
                                    Taxable Amount
                                </th>

                                <th>
                                    Total Tax
                                </th>

                                <th>
                                    Total Amount
                                </th>

                                <th>
                                    Status
                                </th>

                                <th>
                                    Actions
                                </th>

                            </tr>

                            </thead>

                            <tbody>

                            {filteredInvoices.map(
                                (invoice) => (
                                    <tr
                                        key={
                                            invoice.id
                                        }
                                    >

                                        <td>
                                            <strong>
                                                {
                                                    invoice.invoiceNumber
                                                }
                                            </strong>
                                        </td>

                                        <td>
                                            #
                                            {
                                                invoice.orderId
                                            }
                                        </td>

                                        <td>
                                            {
                                                invoice.dealerName ||
                                                "-"
                                            }
                                        </td>

                                        <td>
                                            {
                                                invoice.invoiceDate ||
                                                "-"
                                            }
                                        </td>

                                        <td>
                                            {formatMoney(
                                                invoice.taxableAmount
                                            )}
                                        </td>

                                        <td>
                                            {formatMoney(
                                                invoice.totalTax
                                            )}
                                        </td>

                                        <td>
                                            <strong>
                                                {formatMoney(
                                                    invoice.totalAmount
                                                )}
                                            </strong>
                                        </td>

                                        <td>

                                            <span
                                                className={getStatusClass(
                                                    invoice.status
                                                )}
                                            >
                                                {
                                                    invoice.status
                                                }
                                            </span>

                                        </td>

                                        <td>

                                            <div className="action-buttons">

                                                <button
                                                    type="button"
                                                    className="icon-btn"
                                                    title="View invoice"
                                                    onClick={() =>
                                                        openInvoiceDetails(
                                                            invoice
                                                        )
                                                    }
                                                >
                                                    <Eye
                                                        size={
                                                            17
                                                        }
                                                    />
                                                </button>

                                                {invoice.status !==
                                                    "CANCELLED" && (
                                                        <button
                                                            type="button"
                                                            className="icon-btn danger"
                                                            title="Cancel invoice"
                                                            onClick={() =>
                                                                cancelInvoice(
                                                                    invoice
                                                                )
                                                            }
                                                        >
                                                            <Ban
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
                INVOICE DETAILS MODAL
            ================================================= */}

            {showDetailsModal &&
                selectedInvoice && (
                    <div className="modal-overlay">

                        <div className="modal modal-large">

                            {/* HEADER */}

                            <div className="modal-header">

                                <div>

                                    <h2>
                                        {
                                            selectedInvoice.invoiceNumber
                                        }
                                    </h2>

                                    <p>
                                        Order #
                                        {
                                            selectedInvoice.orderId
                                        }{" "}
                                        •{" "}
                                        {
                                            selectedInvoice.dealerName
                                        }
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    className="modal-close"
                                    onClick={
                                        closeDetailsModal
                                    }
                                >
                                    <X size={20} />
                                </button>

                            </div>

                            {/* SUMMARY */}

                            <div className="order-summary">

                                <div>

                                    <span>
                                        Status
                                    </span>

                                    <span
                                        className={getStatusClass(
                                            selectedInvoice.status
                                        )}
                                    >
                                        {
                                            selectedInvoice.status
                                        }
                                    </span>

                                </div>

                                <div>

                                    <span>
                                        Invoice Date
                                    </span>

                                    <strong>
                                        {
                                            selectedInvoice.invoiceDate
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Total Amount
                                    </span>

                                    <strong>
                                        {formatMoney(
                                            selectedInvoice.totalAmount
                                        )}
                                    </strong>

                                </div>

                            </div>

                            {/* TAX BREAKDOWN */}

                            <div className="order-items-header">

                                <div>

                                    <h3>
                                        Invoice Breakdown
                                    </h3>

                                    <p>
                                        Tax and amount
                                        details.
                                    </p>

                                </div>

                                {selectedInvoice.status !==
                                    "CANCELLED" && (
                                        <button
                                            type="button"
                                            className="secondary-btn"
                                            onClick={() =>
                                                cancelInvoice(
                                                    selectedInvoice
                                                )
                                            }
                                            disabled={
                                                saving
                                            }
                                        >
                                            <Ban
                                                size={
                                                    17
                                                }
                                            />

                                            Cancel Invoice
                                        </button>
                                    )}

                            </div>

                            <div className="table-wrapper">

                                <table className="data-table">

                                    <tbody>

                                    <tr>

                                        <td>
                                            <strong>
                                                Taxable Amount
                                            </strong>
                                        </td>

                                        <td>
                                            {formatMoney(
                                                selectedInvoice.taxableAmount
                                            )}
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>
                                            CGST
                                        </td>

                                        <td>
                                            {formatMoney(
                                                selectedInvoice.cgstAmount
                                            )}
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>
                                            SGST
                                        </td>

                                        <td>
                                            {formatMoney(
                                                selectedInvoice.sgstAmount
                                            )}
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>
                                            IGST
                                        </td>

                                        <td>
                                            {formatMoney(
                                                selectedInvoice.igstAmount
                                            )}
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>
                                            <strong>
                                                Total Tax
                                            </strong>
                                        </td>

                                        <td>
                                            <strong>
                                                {formatMoney(
                                                    selectedInvoice.totalTax
                                                )}
                                            </strong>
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>
                                            <strong>
                                                Grand Total
                                            </strong>
                                        </td>

                                        <td>
                                            <strong>
                                                {formatMoney(
                                                    selectedInvoice.totalAmount
                                                )}
                                            </strong>
                                        </td>

                                    </tr>

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>
                )}

        </div>
    );
};

export default Invoices;