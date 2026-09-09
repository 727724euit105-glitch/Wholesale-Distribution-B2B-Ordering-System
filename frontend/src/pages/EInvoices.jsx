import { useEffect, useMemo, useState } from "react";
import {
    Eye,
    FileCheck,
    RefreshCw,
    Search,
    X,
    Ban,
} from "lucide-react";

import eInvoiceApi from "../api/eInvoiceApi";
import invoiceApi from "../api/invoiceApi";

const EInvoices = () => {
    const [eInvoices, setEInvoices] = useState([]);
    const [invoices, setInvoices] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [searchTerm, setSearchTerm] = useState("");

    const [showDetailsModal, setShowDetailsModal] =
        useState(false);

    const [showCancelModal, setShowCancelModal] =
        useState(false);

    const [selectedEInvoice, setSelectedEInvoice] =
        useState(null);

    const [cancelReason, setCancelReason] =
        useState("");

    const [cancelRemarks, setCancelRemarks] =
        useState("");

    /* =====================================================
       LOAD E-INVOICES
    ===================================================== */

    const loadEInvoices = async () => {
        try {
            setLoading(true);
            setError("");

            const response =
                await eInvoiceApi.getAll();

            setEInvoices(response || []);
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to load E-Invoices."
            );
        } finally {
            setLoading(false);
        }
    };

    /* =====================================================
       LOAD INVOICES
    ===================================================== */

    const loadInvoices = async () => {
        try {
            const response =
                await invoiceApi.getAll();

            setInvoices(response || []);
        } catch (err) {
            console.error(err);
        }
    };

    /* =====================================================
       INITIAL LOAD
    ===================================================== */

    useEffect(() => {
        loadEInvoices();
        loadInvoices();
    }, []);

    /* =====================================================
       SEARCH
    ===================================================== */

    const filteredEInvoices = useMemo(() => {
        const keyword =
            searchTerm.trim().toLowerCase();

        if (!keyword) {
            return eInvoices;
        }

        return eInvoices.filter((item) => {
            return (
                String(item.id || "")
                    .toLowerCase()
                    .includes(keyword) ||

                String(item.invoiceId || "")
                    .toLowerCase()
                    .includes(keyword) ||

                String(item.invoiceNumber || "")
                    .toLowerCase()
                    .includes(keyword) ||

                String(item.irn || "")
                    .toLowerCase()
                    .includes(keyword) ||

                String(
                    item.acknowledgementNumber || ""
                )
                    .toLowerCase()
                    .includes(keyword) ||

                String(item.status || "")
                    .toLowerCase()
                    .includes(keyword)
            );
        });
    }, [eInvoices, searchTerm]);

    /* =====================================================
       STATISTICS
    ===================================================== */

    const totalEInvoices = eInvoices.length;

    const generatedCount = eInvoices.filter(
        (item) =>
            item.status === "GENERATED"
    ).length;

    const cancelledCount = eInvoices.filter(
        (item) =>
            item.status === "CANCELLED"
    ).length;

    /* =====================================================
       STATUS CLASS
    ===================================================== */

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

    /* =====================================================
       GENERATE IRN
    ===================================================== */

    const handleGenerateIRN = async () => {
        const invoiceId = window.prompt(
            "Enter Invoice ID to generate IRN:"
        );

        if (!invoiceId) {
            return;
        }

        const numericInvoiceId =
            Number(invoiceId);

        if (
            Number.isNaN(numericInvoiceId) ||
            numericInvoiceId <= 0
        ) {
            setError(
                "Please enter a valid Invoice ID."
            );
            return;
        }

        const invoiceExists = invoices.some(
            (invoice) =>
                Number(invoice.id) ===
                numericInvoiceId
        );

        if (!invoiceExists) {
            setError(
                `Invoice #${numericInvoiceId} was not found.`
            );
            return;
        }

        const alreadyExists =
            eInvoices.some(
                (item) =>
                    Number(item.invoiceId) ===
                    numericInvoiceId
            );

        if (alreadyExists) {
            setError(
                `An E-Invoice already exists for Invoice #${numericInvoiceId}.`
            );
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await eInvoiceApi.generateIRN(
                numericInvoiceId
            );

            setSuccess(
                `IRN generated successfully for Invoice #${numericInvoiceId}.`
            );

            await loadEInvoices();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to generate IRN."
            );
        } finally {
            setSaving(false);
        }
    };

    /* =====================================================
       VIEW DETAILS
    ===================================================== */

    const openDetails = async (item) => {
        try {
            setError("");

            const response =
                await eInvoiceApi.getById(
                    item.id
                );

            setSelectedEInvoice(response);
            setShowDetailsModal(true);
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to load E-Invoice details."
            );
        }
    };

    /* =====================================================
       OPEN CANCEL MODAL
    ===================================================== */

    const openCancelModal = (item) => {
        setSelectedEInvoice(item);
        setCancelReason("");
        setCancelRemarks("");
        setShowCancelModal(true);
    };

    /* =====================================================
       CANCEL IRN
    ===================================================== */

    const handleCancelIRN = async () => {
        if (!selectedEInvoice) {
            return;
        }

        if (!cancelReason.trim()) {
            setError(
                "Cancellation reason is required."
            );
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await eInvoiceApi.cancelIRN(
                selectedEInvoice.id,
                cancelReason.trim(),
                cancelRemarks.trim()
            );

            setSuccess(
                `IRN ${selectedEInvoice.irn} cancelled successfully.`
            );

            setShowCancelModal(false);
            setSelectedEInvoice(null);

            await loadEInvoices();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to cancel IRN."
            );
        } finally {
            setSaving(false);
        }
    };

    /* =====================================================
       CLOSE DETAILS
    ===================================================== */

    const closeDetails = () => {
        setShowDetailsModal(false);
        setSelectedEInvoice(null);
    };

    /* =====================================================
       CLOSE CANCEL
    ===================================================== */

    const closeCancelModal = () => {
        setShowCancelModal(false);
        setSelectedEInvoice(null);
        setCancelReason("");
        setCancelRemarks("");
    };

    /* =====================================================
       RENDER
    ===================================================== */

    return (
        <div className="einvoices-page">

            {/* PAGE HEADER */}

            <div className="page-header">

                <div>

                    <h1>E-Invoices</h1>

                    <p>
                        Generate and manage IRNs for
                        invoices.
                    </p>

                </div>

                <div className="page-header-actions">

                    <button
                        type="button"
                        className="secondary-btn"
                        onClick={loadEInvoices}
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
                        onClick={handleGenerateIRN}
                        disabled={saving}
                    >
                        <FileCheck size={18} />

                        Generate IRN
                    </button>

                </div>

            </div>

            {/* ALERTS */}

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

            {/* STATISTICS */}

            <div className="stats-grid">

                <div className="stat-card">

                    <span className="stat-label">
                        Total E-Invoices
                    </span>

                    <strong className="stat-value">
                        {totalEInvoices}
                    </strong>

                </div>

                <div className="stat-card">

                    <span className="stat-label">
                        Generated
                    </span>

                    <strong className="stat-value">
                        {generatedCount}
                    </strong>

                </div>

                <div className="stat-card">

                    <span className="stat-label">
                        Cancelled
                    </span>

                    <strong className="stat-value">
                        {cancelledCount}
                    </strong>

                </div>

            </div>

            {/* TABLE */}

            <div className="content-card">

                <div className="table-toolbar">

                    <div className="search-box">

                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search invoice, IRN, acknowledgement..."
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
                        Loading E-Invoices...
                    </div>
                ) : filteredEInvoices.length === 0 ? (
                    <div className="empty-state">

                        <h3>
                            No E-Invoices found
                        </h3>

                        <p>
                            Generate an IRN from an
                            existing invoice.
                        </p>

                    </div>
                ) : (
                    <div className="table-wrapper">

                        <table className="data-table">

                            <thead>

                            <tr>

                                <th>
                                    E-Invoice ID
                                </th>

                                <th>
                                    Invoice
                                </th>

                                <th>
                                    IRN
                                </th>

                                <th>
                                    Acknowledgement No.
                                </th>

                                <th>
                                    Generated At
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

                            {filteredEInvoices.map(
                                (item) => (
                                    <tr
                                        key={item.id}
                                    >

                                        <td>
                                            <strong>
                                                #{item.id}
                                            </strong>
                                        </td>

                                        <td>
                                            {
                                                item.invoiceNumber ||
                                                `#${item.invoiceId}`
                                            }
                                        </td>

                                        <td>
                                            <span
                                                title={
                                                    item.irn
                                                }
                                            >
                                                {item.irn
                                                    ? `${item.irn.substring(
                                                        0,
                                                        18
                                                    )}...`
                                                    : "-"}
                                            </span>
                                        </td>

                                        <td>
                                            {
                                                item.acknowledgementNumber ||
                                                "-"
                                            }
                                        </td>

                                        <td>
                                            {
                                                item.irnGeneratedAt
                                                    ? new Date(
                                                        item.irnGeneratedAt
                                                    ).toLocaleString()
                                                    : "-"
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

                                            <div className="action-buttons">

                                                <button
                                                    type="button"
                                                    className="icon-btn"
                                                    title="View E-Invoice"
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

                                                {item.status ===
                                                    "GENERATED" && (
                                                        <button
                                                            type="button"
                                                            className="icon-btn danger"
                                                            title="Cancel IRN"
                                                            onClick={() =>
                                                                openCancelModal(
                                                                    item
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

            {/* DETAILS MODAL */}

            {showDetailsModal &&
                selectedEInvoice && (
                    <div className="modal-overlay">

                        <div className="modal modal-large">

                            <div className="modal-header">

                                <div>

                                    <h2>
                                        E-Invoice Details
                                    </h2>

                                    <p>
                                        {
                                            selectedEInvoice.invoiceNumber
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
                                    <X size={20} />
                                </button>

                            </div>

                            <div className="order-summary">

                                <div>

                                    <span>
                                        Status
                                    </span>

                                    <span
                                        className={getStatusClass(
                                            selectedEInvoice.status
                                        )}
                                    >
                                        {
                                            selectedEInvoice.status
                                        }
                                    </span>

                                </div>

                                <div>

                                    <span>
                                        Invoice
                                    </span>

                                    <strong>
                                        {
                                            selectedEInvoice.invoiceNumber
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Invoice ID
                                    </span>

                                    <strong>
                                        #
                                        {
                                            selectedEInvoice.invoiceId
                                        }
                                    </strong>

                                </div>

                            </div>

                            <div className="table-wrapper">

                                <table className="data-table">

                                    <tbody>

                                    <tr>

                                        <td>
                                            <strong>
                                                IRN
                                            </strong>
                                        </td>

                                        <td>
                                            {
                                                selectedEInvoice.irn ||
                                                "-"
                                            }
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>
                                            Acknowledgement Number
                                        </td>

                                        <td>
                                            {
                                                selectedEInvoice.acknowledgementNumber ||
                                                "-"
                                            }
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>
                                            Acknowledgement Date
                                        </td>

                                        <td>
                                            {
                                                selectedEInvoice.acknowledgementDate
                                                    ? new Date(
                                                        selectedEInvoice.acknowledgementDate
                                                    ).toLocaleString()
                                                    : "-"
                                            }
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>
                                            IRN Generated At
                                        </td>

                                        <td>
                                            {
                                                selectedEInvoice.irnGeneratedAt
                                                    ? new Date(
                                                        selectedEInvoice.irnGeneratedAt
                                                    ).toLocaleString()
                                                    : "-"
                                            }
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>
                                            IRN Cancelled At
                                        </td>

                                        <td>
                                            {
                                                selectedEInvoice.irnCancelledAt
                                                    ? new Date(
                                                        selectedEInvoice.irnCancelledAt
                                                    ).toLocaleString()
                                                    : "-"
                                            }
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>
                                            Cancellation Reason
                                        </td>

                                        <td>
                                            {
                                                selectedEInvoice.cancellationReason ||
                                                "-"
                                            }
                                        </td>

                                    </tr>

                                    <tr>

                                        <td>
                                            Cancellation Remarks
                                        </td>

                                        <td>
                                            {
                                                selectedEInvoice.cancellationRemarks ||
                                                "-"
                                            }
                                        </td>

                                    </tr>

                                    </tbody>

                                </table>

                            </div>

                        </div>

                    </div>
                )}

            {/* CANCEL MODAL */}

            {showCancelModal &&
                selectedEInvoice && (
                    <div className="modal-overlay">

                        <div className="modal">

                            <div className="modal-header">

                                <div>

                                    <h2>
                                        Cancel IRN
                                    </h2>

                                    <p>
                                        {
                                            selectedEInvoice.irn
                                        }
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    className="modal-close"
                                    onClick={
                                        closeCancelModal
                                    }
                                >
                                    <X size={20} />
                                </button>

                            </div>

                            <div className="form-group">

                                <label>
                                    Cancellation Reason *
                                </label>

                                <input
                                    type="text"
                                    value={
                                        cancelReason
                                    }
                                    onChange={(event) =>
                                        setCancelReason(
                                            event.target
                                                .value
                                        )
                                    }
                                    placeholder="Enter cancellation reason"
                                />

                            </div>

                            <div className="form-group">

                                <label>
                                    Remarks
                                </label>

                                <textarea
                                    rows="4"
                                    value={
                                        cancelRemarks
                                    }
                                    onChange={(event) =>
                                        setCancelRemarks(
                                            event.target
                                                .value
                                        )
                                    }
                                    placeholder="Enter additional remarks"
                                />

                            </div>

                            <div className="modal-actions">

                                <button
                                    type="button"
                                    className="secondary-btn"
                                    onClick={
                                        closeCancelModal
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    className="danger-btn"
                                    onClick={
                                        handleCancelIRN
                                    }
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Cancelling..."
                                        : "Cancel IRN"}
                                </button>

                            </div>

                        </div>

                    </div>
                )}

        </div>
    );
};

export default EInvoices;