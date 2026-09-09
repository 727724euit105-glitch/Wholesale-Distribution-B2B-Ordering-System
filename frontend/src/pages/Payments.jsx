
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import dealerApi from "../api/dealerApi";
import paymentApi from "../api/paymentApi";

const Payments = () => {
    const { user } = useAuth();

    const role = user?.role;

    const isDealer = role === "DEALER";

    const canRecordPayment =
        role === "ADMIN" || role === "SALESPERSON";

    const [dealers, setDealers] = useState([]);
    const [payments, setPayments] = useState([]);

    const [selectedDealer, setSelectedDealer] = useState("");
    const [amount, setAmount] = useState("");

    const [loading, setLoading] = useState(false);
    const [paymentsLoading, setPaymentsLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [searchTerm, setSearchTerm] = useState("");


    // =====================================================
    // LOAD DEALERS + PAYMENTS
    // =====================================================

    useEffect(() => {
        if (role) {
            loadData();
        }
    }, [role]);


    const loadData = async () => {
        await loadDealers();
    };


    // =====================================================
    // LOAD DEALERS
    // =====================================================

    const loadDealers = async () => {

        setLoading(true);
        setError("");

        try {

            // =================================================
            // DEALER
            // =================================================

            if (isDealer) {

                const dealer =
                    await dealerApi.getMyDealer();

                if (dealer) {

                    setDealers([dealer]);

                    setSelectedDealer(
                        String(dealer.id)
                    );

                    await loadPaymentsForDealer(
                        dealer.id
                    );

                } else {

                    setDealers([]);
                    setSelectedDealer("");
                    setPayments([]);
                }

                return;
            }


            // =================================================
            // ADMIN + SALESPERSON
            // =================================================

            const response =
                await dealerApi.getAll(
                    0,
                    100,
                    "id",
                    "asc"
                );

            const dealerList =
                response?.content || [];

            setDealers(dealerList);

            setSelectedDealer("");

            await loadAllPayments();

        } catch (err) {

            console.error(
                "Failed to load payment data:",
                err
            );

            setDealers([]);
            setPayments([]);

            setError(
                err?.response?.data?.message ||
                "Failed to load payment information."
            );

        } finally {

            setLoading(false);
        }
    };


    // =====================================================
    // LOAD ALL PAYMENTS
    // =====================================================

    const loadAllPayments = async () => {

        setPaymentsLoading(true);

        try {

            const data =
                await paymentApi.getAll();

            setPayments(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (err) {

            console.error(
                "Failed to load payments:",
                err
            );

            setPayments([]);

            setError(
                err?.response?.data?.message ||
                "Failed to load payment history."
            );

        } finally {

            setPaymentsLoading(false);
        }
    };


    // =====================================================
    // LOAD DEALER PAYMENTS
    // =====================================================

    const loadPaymentsForDealer = async (
        dealerId
    ) => {

        setPaymentsLoading(true);

        try {

            const data =
                await paymentApi.getByDealer(
                    dealerId
                );

            setPayments(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (err) {

            console.error(
                "Failed to load dealer payments:",
                err
            );

            setPayments([]);

            setError(
                err?.response?.data?.message ||
                "Failed to load payment history."
            );

        } finally {

            setPaymentsLoading(false);
        }
    };


    // =====================================================
    // REFRESH PAYMENT HISTORY
    // =====================================================

    const refreshPayments = async () => {

        if (isDealer) {

            if (dealers.length > 0) {

                await loadPaymentsForDealer(
                    dealers[0].id
                );
            }

        } else {

            await loadAllPayments();
        }
    };


    // =====================================================
    // RECORD PAYMENT
    // =====================================================

    const handlePayment = async (e) => {

        e.preventDefault();

        setError("");
        setSuccess("");

        if (!canRecordPayment) {

            setError(
                "You do not have permission to record payments."
            );

            return;
        }

        if (!selectedDealer) {

            setError(
                "Please select a dealer."
            );

            return;
        }

        if (!amount || Number(amount) <= 0) {

            setError(
                "Please enter a valid payment amount."
            );

            return;
        }

        setSaving(true);

        try {

            const paymentData = {
                dealerId: Number(selectedDealer),
                amount: Number(amount),
            };

            const response =
                await paymentApi.makePayment(
                    paymentData
                );

            setSuccess(
                typeof response === "string"
                    ? response
                    : "Payment recorded successfully."
            );

            setAmount("");

            // Refresh dealer information
            const dealerResponse =
                await dealerApi.getAll(
                    0,
                    100,
                    "id",
                    "asc"
                );

            setDealers(
                dealerResponse?.content || []
            );

            // Refresh payment history
            await refreshPayments();

        } catch (err) {

            console.error(
                "Payment failed:",
                err
            );

            setError(
                err?.response?.data?.message ||
                "Failed to record payment."
            );

        } finally {

            setSaving(false);
        }
    };


    // =====================================================
    // FILTER DEALERS
    // =====================================================

    const filteredDealers =
        dealers.filter((dealer) => {

            const search =
                searchTerm
                    .trim()
                    .toLowerCase();

            if (!search) {
                return true;
            }

            return (
                String(dealer.id)
                    .toLowerCase()
                    .includes(search) ||

                (dealer.dealerName || "")
                    .toLowerCase()
                    .includes(search) ||

                (dealer.shopName || "")
                    .toLowerCase()
                    .includes(search) ||

                (dealer.mobile || "")
                    .toLowerCase()
                    .includes(search)
            );
        });


    // =====================================================
    // DEALER NAME
    // =====================================================

    const getDealerName = (dealer) => {

        if (!dealer) {
            return "Unknown Dealer";
        }

        return (
            dealer.dealerName ||
            dealer.shopName ||
            `Dealer #${dealer.id}`
        );
    };


    // =====================================================
    // PAYMENT TOTALS
    // =====================================================

    const totalPaymentAmount =
        payments.reduce(
            (total, payment) =>
                total + Number(payment.amount || 0),
            0
        );


    return (
        <div className="page-container">

            {/* =================================================
                PAGE HEADER
            ================================================= */}

            <div className="page-header">

                <div>
                    <h1>Payments</h1>

                    <p>
                        Manage dealer payments and payment
                        information.
                    </p>
                </div>

            </div>


            {/* =================================================
                MESSAGES
            ================================================= */}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {success && (
                <div className="success-message">
                    {success}
                </div>
            )}


            {/* =================================================
                STATS
            ================================================= */}

            <div className="stats-row">

                <div className="stat-card">

                    <div className="stat-label">
                        Total Dealers
                    </div>

                    <div className="stat-value">
                        {dealers.length}
                    </div>

                </div>


                <div className="stat-card">

                    <div className="stat-label">
                        Total Payments
                    </div>

                    <div className="stat-value">
                        {payments.length}
                    </div>

                </div>


                <div className="stat-card">

                    <div className="stat-label">
                        Total Amount
                    </div>

                    <div className="stat-value">
                        ₹{totalPaymentAmount.toFixed(2)}
                    </div>

                </div>


                <div className="stat-card">

                    <div className="stat-label">
                        Your Role
                    </div>

                    <div className="stat-value">
                        {role || "Unknown"}
                    </div>

                </div>

            </div>


            {/* =================================================
                DEALER PAYMENT INFORMATION
            ================================================= */}

            {isDealer && (
                <div className="content-card">

                    <div className="card-header">

                        <div>
                            <h2>
                                Dealer Payment Information
                            </h2>

                            <p>
                                You can view your linked dealer
                                account information.
                            </p>
                        </div>

                    </div>


                    {dealers.length > 0 ? (

                        <div className="info-box">

                            <p>
                                <strong>
                                    Linked Dealer:
                                </strong>{" "}
                                {getDealerName(dealers[0])}
                            </p>

                            <p>
                                <strong>
                                    Dealer ID:
                                </strong>{" "}
                                {dealers[0].id}
                            </p>

                            <p>
                                <strong>
                                    Shop:
                                </strong>{" "}
                                {dealers[0].shopName || "-"}
                            </p>

                            <p>
                                <strong>
                                    Mobile:
                                </strong>{" "}
                                {dealers[0].mobile || "-"}
                            </p>

                            <p>
                                <strong>
                                    Outstanding Amount:
                                </strong>{" "}
                                ₹
                                {Number(
                                    dealers[0]
                                        .outstandingAmount || 0
                                ).toFixed(2)}
                            </p>

                            <p>
                                <strong>
                                    Credit Limit:
                                </strong>{" "}
                                ₹
                                {Number(
                                    dealers[0]
                                        .creditLimit || 0
                                ).toFixed(2)}
                            </p>

                            <p>
                                <strong>
                                    Payment Permission:
                                </strong>{" "}
                                View only
                            </p>

                        </div>

                    ) : (

                        <div className="empty-state">
                            No linked dealer account found.
                        </div>
                    )}

                </div>
            )}


            {/* =================================================
                RECORD PAYMENT
            ================================================= */}

            {canRecordPayment && (
                <div className="content-card">

                    <div className="card-header">

                        <div>
                            <h2>
                                Record Payment
                            </h2>

                            <p>
                                Record a payment received from
                                a dealer.
                            </p>
                        </div>

                    </div>


                    <form
                        onSubmit={handlePayment}
                        className="form-grid"
                    >

                        {/* DEALER */}

                        <div className="form-group">

                            <label>
                                Dealer
                            </label>

                            <select
                                value={selectedDealer}
                                onChange={(e) =>
                                    setSelectedDealer(
                                        e.target.value
                                    )
                                }
                                disabled={
                                    loading ||
                                    saving
                                }
                            >

                                <option value="">
                                    Select Dealer
                                </option>

                                {dealers.map(
                                    (dealer) => (
                                        <option
                                            key={dealer.id}
                                            value={dealer.id}
                                        >
                                            {getDealerName(
                                                dealer
                                            )}{" "}
                                            (ID:{" "}
                                            {dealer.id})
                                        </option>
                                    )
                                )}

                            </select>

                        </div>


                        {/* AMOUNT */}

                        <div className="form-group">

                            <label>
                                Payment Amount
                            </label>

                            <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                placeholder="Enter amount"
                                value={amount}
                                onChange={(e) =>
                                    setAmount(
                                        e.target.value
                                    )
                                }
                                disabled={
                                    saving
                                }
                            />

                        </div>


                        {/* BUTTON */}

                        <div className="form-actions">

                            <button
                                type="submit"
                                className="primary-button"
                                disabled={
                                    saving ||
                                    loading ||
                                    !selectedDealer ||
                                    !amount
                                }
                            >

                                {saving
                                    ? "Recording..."
                                    : "Record Payment"}

                            </button>

                        </div>

                    </form>

                </div>
            )}


            {/* =================================================
                PAYMENT HISTORY
            ================================================= */}

            <div className="content-card">

                <div className="card-header">

                    <div>
                        <h2>
                            Payment History
                        </h2>

                        <p>
                            {isDealer
                                ? "Payments recorded for your linked dealer account."
                                : "All payments recorded in the system."}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="secondary-button"
                        onClick={refreshPayments}
                        disabled={paymentsLoading}
                    >
                        {paymentsLoading
                            ? "Refreshing..."
                            : "Refresh"}
                    </button>

                </div>


                {paymentsLoading ? (

                    <div className="loading-state">
                        Loading payment history...
                    </div>

                ) : payments.length === 0 ? (

                    <div className="empty-state">
                        No payment records found.
                    </div>

                ) : (

                    <div className="table-container">

                        <table className="data-table">

                            <thead>

                            <tr>

                                <th>
                                    Payment ID
                                </th>

                                <th>
                                    Dealer
                                </th>

                                <th>
                                    Dealer ID
                                </th>

                                <th>
                                    Amount
                                </th>

                                <th>
                                    Payment Date
                                </th>

                            </tr>

                            </thead>

                            <tbody>

                            {payments.map(
                                (payment) => (

                                    <tr
                                        key={
                                            payment.id
                                        }
                                    >

                                        <td>
                                            {
                                                payment.id
                                            }
                                        </td>

                                        <td>
                                            {
                                                payment.dealerName ||
                                                "-"
                                            }
                                        </td>

                                        <td>
                                            {
                                                payment.dealerId
                                            }
                                        </td>

                                        <td>
                                            ₹
                                            {Number(
                                                payment.amount ||
                                                0
                                            ).toFixed(2)}
                                        </td>

                                        <td>
                                            {payment.paymentDate
                                                ? new Date(
                                                    payment.paymentDate
                                                ).toLocaleString()
                                                : "-"}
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
                DEALER LIST
            ================================================= */}

            <div className="content-card">

                <div className="card-header">

                    <div>
                        <h2>
                            {isDealer
                                ? "Your Linked Dealer"
                                : "Dealers"}
                        </h2>

                        <p>
                            {isDealer
                                ? "Your linked dealer account."
                                : "Dealers available for payment processing."}
                        </p>
                    </div>

                </div>


                {/* SEARCH */}

                {!isDealer && (
                    <div className="search-bar">

                        <input
                            type="text"
                            placeholder="Search dealers..."
                            value={searchTerm}
                            onChange={(e) =>
                                setSearchTerm(
                                    e.target.value
                                )
                            }
                        />

                    </div>
                )}


                {/* LOADING */}

                {loading ? (

                    <div className="loading-state">
                        Loading dealers...
                    </div>

                ) : filteredDealers.length === 0 ? (

                    <div className="empty-state">
                        No dealers found.
                    </div>

                ) : (

                    <div className="table-container">

                        <table className="data-table">

                            <thead>

                            <tr>

                                <th>
                                    ID
                                </th>

                                <th>
                                    Dealer Name
                                </th>

                                <th>
                                    Shop Name
                                </th>

                                <th>
                                    Mobile
                                </th>

                                <th>
                                    Outstanding
                                </th>

                                <th>
                                    Credit Limit
                                </th>

                            </tr>

                            </thead>

                            <tbody>

                            {filteredDealers.map(
                                (dealer) => (

                                    <tr
                                        key={
                                            dealer.id
                                        }
                                    >

                                        <td>
                                            {
                                                dealer.id
                                            }
                                        </td>

                                        <td>
                                            {
                                                dealer.dealerName ||
                                                "-"
                                            }
                                        </td>

                                        <td>
                                            {
                                                dealer.shopName ||
                                                "-"
                                            }
                                        </td>

                                        <td>
                                            {
                                                dealer.mobile ||
                                                "-"
                                            }
                                        </td>

                                        <td>
                                            ₹
                                            {Number(
                                                dealer.outstandingAmount ||
                                                0
                                            ).toFixed(2)}
                                        </td>

                                        <td>
                                            ₹
                                            {Number(
                                                dealer.creditLimit ||
                                                0
                                            ).toFixed(2)}
                                        </td>

                                    </tr>

                                )
                            )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
};

export default Payments;
