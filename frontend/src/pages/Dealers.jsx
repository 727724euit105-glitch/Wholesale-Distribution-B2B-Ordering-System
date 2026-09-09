import { useEffect, useState } from "react";
import {
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2,
    X,
    Users,
} from "lucide-react";

import dealerApi from "../api/dealerApi";

const emptyForm = {
    dealerName: "",
    shopName: "",
    mobile: "",
    email: "",
    gstNumber: "",
    address: "",
    creditLimit: "",
    salespersonId: "",
};

function Dealers() {
    const [dealers, setDealers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchKeyword, setSearchKeyword] = useState("");

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    const [showForm, setShowForm] = useState(false);
    const [showDetails, setShowDetails] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [selectedDealer, setSelectedDealer] = useState(null);

    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    const pageSize = 10;

    useEffect(() => {
        loadDealers();
    }, [page]);

    const loadDealers = async () => {
        try {
            setLoading(true);
            setError("");

            console.log("=================================");
            console.log("LOADING DEALERS");
            console.log("PAGE:", page);
            console.log("PAGE SIZE:", pageSize);
            console.log("=================================");

            const data = await dealerApi.getAll(
                page,
                pageSize,
                "id",
                "asc"
            );

            console.log("DEALER API RESPONSE:", data);
            console.log("DEALER CONTENT:", data?.content);
            console.log(
                "DEALER COUNT:",
                data?.content?.length
            );

            if (!data) {
                throw new Error(
                    "Dealer API returned an empty response."
                );
            }

            const dealerList = Array.isArray(data.content)
                ? data.content
                : [];

            setDealers(dealerList);

            setTotalPages(
                Number(data.totalPages || 0)
            );

            setTotalElements(
                Number(data.totalElements || 0)
            );

            if (dealerList.length === 0) {
                console.warn(
                    "Dealer API returned 200 OK but content is empty."
                );
            }
        } catch (err) {
            console.error(
                "FAILED TO LOAD DEALERS:",
                err
            );

            console.error(
                "STATUS:",
                err.response?.status
            );

            console.error(
                "RESPONSE:",
                err.response?.data
            );

            if (err.response?.status === 401) {
                setError(
                    "Your session has expired. Please login again."
                );
            } else if (err.response?.status === 403) {
                setError(
                    "You do not have permission to access dealers."
                );
            } else {
                setError(
                    err.response?.data?.message ||
                    err.response?.data?.detail ||
                    err.message ||
                    "Failed to load dealers."
                );
            }

            setDealers([]);
            setTotalPages(0);
            setTotalElements(0);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        const keyword = searchKeyword.trim();

        if (!keyword) {
            setPage(0);
            await loadDealers();
            return;
        }

        try {
            setLoading(true);
            setError("");

            console.log(
                "SEARCHING DEALERS:",
                keyword
            );

            const data = await dealerApi.search(keyword);

            console.log(
                "DEALER SEARCH RESPONSE:",
                data
            );

            const dealerList = Array.isArray(data)
                ? data
                : [];

            setDealers(dealerList);
            setTotalPages(0);
            setTotalElements(dealerList.length);
        } catch (err) {
            console.error(
                "DEALER SEARCH FAILED:",
                err
            );

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to search dealers."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleClearSearch = async () => {
        setSearchKeyword("");
        setPage(0);
        await loadDealers();
    };

    const openAddForm = () => {
        setEditingId(null);
        setForm({ ...emptyForm });
        setFormError("");
        setShowForm(true);
    };

    const openEditForm = (dealer) => {
        setEditingId(dealer.id);

        setForm({
            dealerName: dealer.dealerName || "",
            shopName: dealer.shopName || "",
            mobile: dealer.mobile || "",
            email: dealer.email || "",
            gstNumber: dealer.gstNumber || "",
            address: dealer.address || "",
            creditLimit:
                dealer.creditLimit !== null &&
                dealer.creditLimit !== undefined
                    ? String(dealer.creditLimit)
                    : "",
            salespersonId:
                dealer.salespersonId !== null &&
                dealer.salespersonId !== undefined
                    ? String(dealer.salespersonId)
                    : "",
        });

        setFormError("");
        setShowForm(true);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const validateForm = () => {
        if (!form.dealerName.trim()) {
            return "Dealer name is required.";
        }

        if (!form.shopName.trim()) {
            return "Shop name is required.";
        }

        if (
            form.mobile &&
            !/^[0-9]{10}$/.test(
                form.mobile.trim()
            )
        ) {
            return "Mobile number must contain exactly 10 digits.";
        }

        if (
            form.email.trim() &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                form.email.trim()
            )
        ) {
            return "Please enter a valid email address.";
        }

        if (!form.gstNumber.trim()) {
            return "GST number is required.";
        }

        if (!form.address.trim()) {
            return "Address is required.";
        }

        if (form.creditLimit === "") {
            return "Credit limit is required.";
        }

        if (Number(form.creditLimit) < 0) {
            return "Credit limit cannot be negative.";
        }

        return "";
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationError = validateForm();

        if (validationError) {
            setFormError(validationError);
            return;
        }

        try {
            setSaving(true);
            setFormError("");

            const payload = {
                dealerName: form.dealerName.trim(),
                shopName: form.shopName.trim(),
                mobile: form.mobile.trim(),
                email: form.email.trim(),
                gstNumber: form.gstNumber.trim(),
                address: form.address.trim(),
                creditLimit: Number(
                    form.creditLimit
                ),
                salespersonId:
                    form.salespersonId.trim() === ""
                        ? null
                        : Number(
                            form.salespersonId
                        ),
            };

            console.log(
                "DEALER SAVE PAYLOAD:",
                payload
            );

            if (editingId) {
                await dealerApi.update(
                    editingId,
                    payload
                );
            } else {
                await dealerApi.create(payload);
            }

            setShowForm(false);
            setForm({ ...emptyForm });
            setEditingId(null);

            setPage(0);

            await loadDealers();
        } catch (err) {
            console.error(
                "FAILED TO SAVE DEALER:",
                err
            );

            setFormError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to save dealer."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleView = async (id) => {
        try {
            setError("");

            const dealer =
                await dealerApi.getById(id);

            console.log(
                "DEALER DETAILS:",
                dealer
            );

            setSelectedDealer(dealer);
            setShowDetails(true);
        } catch (err) {
            console.error(
                "FAILED TO LOAD DEALER:",
                err
            );

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to load dealer details."
            );
        }
    };

    const handleDelete = async (dealer) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete dealer "${dealer.dealerName}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await dealerApi.remove(
                dealer.id
            );

            await loadDealers();
        } catch (err) {
            console.error(
                "FAILED TO DELETE DEALER:",
                err
            );

            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to delete dealer."
            );
        }
    };

    const formatAmount = (amount) => {
        if (
            amount === null ||
            amount === undefined
        ) {
            return "₹0.00";
        }

        return `₹${Number(amount).toLocaleString(
            "en-IN",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        )}`;
    };

    const availableCredit = (dealer) => {
        const creditLimit = Number(
            dealer.creditLimit || 0
        );

        const outstanding = Number(
            dealer.outstandingAmount || 0
        );

        return creditLimit - outstanding;
    };

    return (
        <div className="page-container">

            <div className="page-header">
                <div>
                    <h1>Dealers</h1>
                    <p>
                        Manage dealers and credit
                        information
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={openAddForm}
                >
                    <Plus size={18} />
                    Add Dealer
                </button>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <div className="search-bar">
                <Search size={18} />

                <input
                    type="text"
                    placeholder="Search dealer..."
                    value={searchKeyword}
                    onChange={(e) =>
                        setSearchKeyword(
                            e.target.value
                        )
                    }
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            handleSearch();
                        }
                    }}
                />

                {searchKeyword && (
                    <button
                        className="icon-button"
                        onClick={
                            handleClearSearch
                        }
                        title="Clear search"
                    >
                        <X size={18} />
                    </button>
                )}

                <button
                    className="secondary-button"
                    onClick={handleSearch}
                >
                    Search
                </button>
            </div>

            <div className="stats-row">

                <div className="stat-card">
                    <div className="stat-icon">
                        <Users size={22} />
                    </div>

                    <div>
                        <span>
                            Total Dealers
                        </span>

                        <strong>
                            {totalElements}
                        </strong>
                    </div>
                </div>

            </div>

            <div className="table-card">

                {loading ? (
                    <div className="loading-state">
                        Loading dealers...
                    </div>
                ) : dealers.length === 0 ? (
                    <div className="empty-state">
                        <Users size={40} />

                        <h3>
                            No dealers found
                        </h3>

                        <p>
                            Add a dealer or try
                            another search.
                        </p>
                    </div>
                ) : (
                    <div className="table-wrapper">

                        <table className="data-table">

                            <thead>
                            <tr>
                                <th>ID</th>
                                <th>Dealer</th>
                                <th>Shop</th>
                                <th>Mobile</th>
                                <th>Credit Limit</th>
                                <th>Outstanding</th>
                                <th>
                                    Available Credit
                                </th>
                                <th>
                                    Salesperson
                                </th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>

                            {dealers.map(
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
                                            <div className="primary-text">
                                                {
                                                    dealer.dealerName
                                                }
                                            </div>

                                            <div className="secondary-text">
                                                {
                                                    dealer.email ||
                                                    "No email"
                                                }
                                            </div>
                                        </td>

                                        <td>
                                            {
                                                dealer.shopName
                                            }
                                        </td>

                                        <td>
                                            {
                                                dealer.mobile ||
                                                "-"
                                            }
                                        </td>

                                        <td>
                                            {formatAmount(
                                                dealer.creditLimit
                                            )}
                                        </td>

                                        <td>
                                            {formatAmount(
                                                dealer.outstandingAmount
                                            )}
                                        </td>

                                        <td>
                                            <strong>
                                                {formatAmount(
                                                    availableCredit(
                                                        dealer
                                                    )
                                                )}
                                            </strong>
                                        </td>

                                        <td>
                                            {
                                                dealer.salespersonName ||
                                                "Unassigned"
                                            }
                                        </td>

                                        <td>
                                            <div className="action-buttons">

                                                <button
                                                    className="icon-button"
                                                    title="View"
                                                    onClick={() =>
                                                        handleView(
                                                            dealer.id
                                                        )
                                                    }
                                                >
                                                    <Eye
                                                        size={
                                                            17
                                                        }
                                                    />
                                                </button>

                                                <button
                                                    className="icon-button"
                                                    title="Edit"
                                                    onClick={() =>
                                                        openEditForm(
                                                            dealer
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
                                                            dealer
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

                {totalPages > 1 &&
                    !searchKeyword && (
                        <div className="pagination">

                            <button
                                className="secondary-button"
                                disabled={
                                    page === 0
                                }
                                onClick={() =>
                                    setPage(
                                        (prev) =>
                                            prev - 1
                                    )
                                }
                            >
                                Previous
                            </button>

                            <span>
                                Page {page + 1} of{" "}
                                {totalPages}
                            </span>

                            <button
                                className="secondary-button"
                                disabled={
                                    page >=
                                    totalPages - 1
                                }
                                onClick={() =>
                                    setPage(
                                        (prev) =>
                                            prev + 1
                                    )
                                }
                            >
                                Next
                            </button>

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
                                        ? "Edit Dealer"
                                        : "Add Dealer"}
                                </h2>

                                <p>
                                    Enter dealer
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
                            onSubmit={handleSubmit}
                        >

                            <div className="form-group">
                                <label>
                                    Dealer Name *
                                </label>

                                <input
                                    name="dealerName"
                                    value={
                                        form.dealerName
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Shop Name *
                                </label>

                                <input
                                    name="shopName"
                                    value={
                                        form.shopName
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Mobile
                                </label>

                                <input
                                    name="mobile"
                                    value={
                                        form.mobile
                                    }
                                    maxLength={10}
                                    onChange={
                                        handleChange
                                    }
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Email
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={
                                        form.email
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    GST Number *
                                </label>

                                <input
                                    name="gstNumber"
                                    value={
                                        form.gstNumber
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Credit Limit *
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    name="creditLimit"
                                    value={
                                        form.creditLimit
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />
                            </div>

                            <div className="form-group full-width">
                                <label>
                                    Address *
                                </label>

                                <textarea
                                    name="address"
                                    rows="3"
                                    value={
                                        form.address
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Salesperson ID
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    name="salespersonId"
                                    value={
                                        form.salespersonId
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="Optional"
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
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Dealer"
                                            : "Add Dealer"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

            {/* DETAILS MODAL */}

            {showDetails &&
                selectedDealer && (
                    <div className="modal-overlay">

                        <div className="modal details-modal">

                            <div className="modal-header">

                                <div>
                                    <h2>
                                        Dealer Details
                                    </h2>

                                    <p>
                                        #
                                        {
                                            selectedDealer.id
                                        }
                                    </p>
                                </div>

                                <button
                                    className="icon-button"
                                    onClick={() =>
                                        setShowDetails(
                                            false
                                        )
                                    }
                                >
                                    <X size={20} />
                                </button>

                            </div>

                            <div className="details-grid">

                                <div>
                                    <span>
                                        Dealer Name
                                    </span>

                                    <strong>
                                        {
                                            selectedDealer.dealerName
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Shop Name
                                    </span>

                                    <strong>
                                        {
                                            selectedDealer.shopName
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Mobile
                                    </span>

                                    <strong>
                                        {
                                            selectedDealer.mobile ||
                                            "-"
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Email
                                    </span>

                                    <strong>
                                        {
                                            selectedDealer.email ||
                                            "-"
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        GST Number
                                    </span>

                                    <strong>
                                        {
                                            selectedDealer.gstNumber
                                        }
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Credit Limit
                                    </span>

                                    <strong>
                                        {formatAmount(
                                            selectedDealer.creditLimit
                                        )}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Outstanding
                                    </span>

                                    <strong>
                                        {formatAmount(
                                            selectedDealer.outstandingAmount
                                        )}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Available Credit
                                    </span>

                                    <strong>
                                        {formatAmount(
                                            availableCredit(
                                                selectedDealer
                                            )
                                        )}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Salesperson
                                    </span>

                                    <strong>
                                        {
                                            selectedDealer.salespersonName ||
                                            "Unassigned"
                                        }
                                    </strong>
                                </div>

                                <div className="full-width">
                                    <span>
                                        Address
                                    </span>

                                    <strong>
                                        {
                                            selectedDealer.address
                                        }
                                    </strong>
                                </div>

                            </div>

                            <div className="form-actions">

                                <button
                                    className="secondary-button"
                                    onClick={() => {
                                        setShowDetails(
                                            false
                                        );

                                        openEditForm(
                                            selectedDealer
                                        );
                                    }}
                                >
                                    <Pencil size={17} />
                                    Edit Dealer
                                </button>

                                <button
                                    className="primary-button"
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

        </div>
    );
}

export default Dealers;