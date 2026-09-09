import { useEffect, useMemo, useState } from "react";
import { Eye, Plus, Search, Truck, X } from "lucide-react";

import eWayBillApi from "../api/eWayBillApi";
import eInvoiceApi from "../api/eInvoiceApi";

const EWayBills = () => {
    const [eWayBills, setEWayBills] = useState([]);
    const [eInvoices, setEInvoices] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");

    const [showGenerateModal, setShowGenerateModal] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);

    const [selectedEWayBill, setSelectedEWayBill] = useState(null);

    const [formData, setFormData] = useState({
        eInvoiceId: "",
        transportMode: "ROAD",
        vehicleNumber: "",
        transporterName: "",
    });

    const [submitting, setSubmitting] = useState(false);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [eWayBillData, eInvoiceData] = await Promise.all([
                eWayBillApi.getByEInvoice,
                eInvoiceApi.getAll(),
            ]);

            // The backend currently does not expose GET /e-way-bills.
            // So we load E-Way Bills through the available E-Invoice endpoints.
            const invoices = Array.isArray(eInvoiceData)
                ? eInvoiceData
                : [];

            setEInvoices(invoices);

            const generatedEWayBills = [];

            for (const eInvoice of invoices) {
                try {
                    const eWayBill =
                        await eWayBillApi.getByEInvoice(eInvoice.id);

                    if (eWayBill) {
                        generatedEWayBills.push(eWayBill);
                    }
                } catch (err) {
                    // 404 simply means this E-Invoice has no E-Way Bill.
                }
            }

            setEWayBills(generatedEWayBills);
        } catch (err) {
            console.error("Failed to load E-Way Bills:", err);

            setError(
                err.response?.data?.message ||
                "Failed to load E-Way Bills"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filteredEWayBills = useMemo(() => {
        const keyword = searchTerm.toLowerCase().trim();

        if (!keyword) {
            return eWayBills;
        }

        return eWayBills.filter((item) =>
            String(item.ewayBillNumber || "")
                .toLowerCase()
                .includes(keyword) ||
            String(item.eInvoiceId || "")
                .toLowerCase()
                .includes(keyword) ||
            String(item.vehicleNumber || "")
                .toLowerCase()
                .includes(keyword) ||
            String(item.transportMode || "")
                .toLowerCase()
                .includes(keyword) ||
            String(item.transporterName || "")
                .toLowerCase()
                .includes(keyword)
        );
    }, [eWayBills, searchTerm]);

    const availableEInvoices = useMemo(() => {
        const existingIds = new Set(
            eWayBills.map((item) => item.eInvoiceId)
        );

        return eInvoices.filter(
            (invoice) =>
                invoice.status === "GENERATED" &&
                !existingIds.has(invoice.id)
        );
    }, [eInvoices, eWayBills]);

    const openGenerateModal = () => {
        setFormData({
            eInvoiceId: "",
            transportMode: "ROAD",
            vehicleNumber: "",
            transporterName: "",
        });

        setShowGenerateModal(true);
    };

    const closeGenerateModal = () => {
        if (!submitting) {
            setShowGenerateModal(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleGenerate = async (e) => {
        e.preventDefault();

        if (!formData.eInvoiceId) {
            alert("Please select an E-Invoice.");
            return;
        }

        if (!formData.transportMode.trim()) {
            alert("Transport mode is required.");
            return;
        }

        if (!formData.vehicleNumber.trim()) {
            alert("Vehicle number is required.");
            return;
        }

        try {
            setSubmitting(true);

            const generated = await eWayBillApi.generate(
                formData.eInvoiceId,
                {
                    transportMode: formData.transportMode.trim(),
                    vehicleNumber: formData.vehicleNumber.trim(),
                    transporterName:
                        formData.transporterName.trim() || null,
                }
            );

            setEWayBills((prev) => [generated, ...prev]);

            setShowGenerateModal(false);

            alert(
                `E-Way Bill ${generated.ewayBillNumber} generated successfully.`
            );
        } catch (err) {
            console.error("Failed to generate E-Way Bill:", err);

            alert(
                err.response?.data?.message ||
                "Failed to generate E-Way Bill."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleViewDetails = async (id) => {
        try {
            const data = await eWayBillApi.getById(id);

            setSelectedEWayBill(data);
            setShowDetailsModal(true);
        } catch (err) {
            console.error("Failed to load E-Way Bill:", err);

            alert(
                err.response?.data?.message ||
                "Failed to load E-Way Bill details."
            );
        }
    };

    const formatDateTime = (value) => {
        if (!value) {
            return "-";
        }

        return new Date(value).toLocaleString("en-IN");
    };

    const getStatusClass = (status) => {
        switch (status) {
            case "GENERATED":
                return "status-badge status-completed";

            case "CANCELLED":
                return "status-badge status-cancelled";

            default:
                return "status-badge status-pending";
        }
    };

    if (loading) {
        return (
            <div className="page-container">
                <div className="page-header">
                    <div>
                        <h1>E-Way Bills</h1>
                        <p>Manage generated E-Way Bills</p>
                    </div>
                </div>

                <div className="content-card">
                    <p>Loading E-Way Bills...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="page-container">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1>E-Way Bills</h1>
                    <p>Manage transportation documents for E-Invoices</p>
                </div>

                <button
                    className="primary-btn"
                    onClick={openGenerateModal}
                >
                    <Plus size={18} />
                    Generate E-Way Bill
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {/* Stats */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">
                        <Truck size={20} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Total E-Way Bills
                        </div>

                        <div className="stat-value">
                            {eWayBills.length}
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Truck size={20} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Generated
                        </div>

                        <div className="stat-value">
                            {
                                eWayBills.filter(
                                    (item) =>
                                        item.status === "GENERATED"
                                ).length
                            }
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">
                        <Truck size={20} />
                    </div>

                    <div>
                        <div className="stat-label">
                            Cancelled
                        </div>

                        <div className="stat-value">
                            {
                                eWayBills.filter(
                                    (item) =>
                                        item.status === "CANCELLED"
                                ).length
                            }
                        </div>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="content-card">
                <div className="table-toolbar">
                    <div className="search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search E-Way Bill, vehicle, transporter..."
                            value={searchTerm}
                            onChange={(e) =>
                                setSearchTerm(e.target.value)
                            }
                        />
                    </div>
                </div>

                {filteredEWayBills.length === 0 ? (
                    <div className="empty-state">
                        <Truck size={40} />

                        <h3>No E-Way Bills found</h3>

                        <p>
                            Generate an E-Way Bill for a valid generated
                            E-Invoice.
                        </p>
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>E-Way Bill Number</th>
                                <th>E-Invoice ID</th>
                                <th>Transport Mode</th>
                                <th>Vehicle Number</th>
                                <th>Transporter</th>
                                <th>Status</th>
                                <th>Generated At</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredEWayBills.map((item) => (
                                <tr key={item.id}>
                                    <td>#{item.id}</td>

                                    <td>
                                        <strong>
                                            {item.ewayBillNumber}
                                        </strong>
                                    </td>

                                    <td>
                                        #{item.eInvoiceId}
                                    </td>

                                    <td>
                                        {item.transportMode}
                                    </td>

                                    <td>
                                        {item.vehicleNumber}
                                    </td>

                                    <td>
                                        {item.transporterName || "-"}
                                    </td>

                                    <td>
                                            <span
                                                className={getStatusClass(
                                                    item.status
                                                )}
                                            >
                                                {item.status}
                                            </span>
                                    </td>

                                    <td>
                                        {formatDateTime(
                                            item.generatedAt
                                        )}
                                    </td>

                                    <td>
                                        <button
                                            className="icon-btn"
                                            title="View Details"
                                            onClick={() =>
                                                handleViewDetails(
                                                    item.id
                                                )
                                            }
                                        >
                                            <Eye size={17} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Generate Modal */}
            {showGenerateModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <div>
                                <h2>Generate E-Way Bill</h2>
                                <p>
                                    Create an E-Way Bill for a generated
                                    E-Invoice.
                                </p>
                            </div>

                            <button
                                className="modal-close"
                                onClick={closeGenerateModal}
                                disabled={submitting}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleGenerate}>
                            <div className="form-group">
                                <label>
                                    E-Invoice
                                </label>

                                <select
                                    name="eInvoiceId"
                                    value={formData.eInvoiceId}
                                    onChange={handleInputChange}
                                    required
                                >
                                    <option value="">
                                        Select E-Invoice
                                    </option>

                                    {availableEInvoices.map(
                                        (invoice) => (
                                            <option
                                                key={invoice.id}
                                                value={invoice.id}
                                            >
                                                {invoice.invoiceNumber}
                                                {" - "}
                                                E-Invoice #{invoice.id}
                                            </option>
                                        )
                                    )}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>
                                    Transport Mode
                                </label>

                                <input
                                    type="text"
                                    name="transportMode"
                                    placeholder="Example: ROAD"
                                    value={formData.transportMode}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Vehicle Number
                                </label>

                                <input
                                    type="text"
                                    name="vehicleNumber"
                                    placeholder="Example: TN38AB1234"
                                    value={formData.vehicleNumber}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Transporter Name
                                </label>

                                <input
                                    type="text"
                                    name="transporterName"
                                    placeholder="Enter transporter name"
                                    value={formData.transporterName}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="secondary-btn"
                                    onClick={closeGenerateModal}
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
                                        ? "Generating..."
                                        : "Generate E-Way Bill"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Details Modal */}
            {showDetailsModal && selectedEWayBill && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <div>
                                <h2>
                                    E-Way Bill Details
                                </h2>

                                <p>
                                    E-Way Bill #
                                    {selectedEWayBill.id}
                                </p>
                            </div>

                            <button
                                className="modal-close"
                                onClick={() =>
                                    setShowDetailsModal(false)
                                }
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="details-grid">
                            <div className="detail-item">
                                <span>
                                    E-Way Bill Number
                                </span>

                                <strong>
                                    {
                                        selectedEWayBill.ewayBillNumber
                                    }
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>
                                    E-Invoice ID
                                </span>

                                <strong>
                                    #
                                    {
                                        selectedEWayBill.eInvoiceId
                                    }
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>
                                    Transport Mode
                                </span>

                                <strong>
                                    {
                                        selectedEWayBill.transportMode
                                    }
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>
                                    Vehicle Number
                                </span>

                                <strong>
                                    {
                                        selectedEWayBill.vehicleNumber
                                    }
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>
                                    Transporter Name
                                </span>

                                <strong>
                                    {
                                        selectedEWayBill.transporterName ||
                                        "-"
                                    }
                                </strong>
                            </div>

                            <div className="detail-item">
                                <span>
                                    Status
                                </span>

                                <strong>
                                    <span
                                        className={getStatusClass(
                                            selectedEWayBill.status
                                        )}
                                    >
                                        {
                                            selectedEWayBill.status
                                        }
                                    </span>
                                </strong>
                            </div>

                            <div className="detail-item detail-item-full">
                                <span>
                                    Generated At
                                </span>

                                <strong>
                                    {formatDateTime(
                                        selectedEWayBill.generatedAt
                                    )}
                                </strong>
                            </div>
                        </div>

                        <div className="modal-actions">
                            <button
                                className="secondary-btn"
                                onClick={() =>
                                    setShowDetailsModal(false)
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

export default EWayBills;