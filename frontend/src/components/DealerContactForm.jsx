import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import dealerApi from "../api/dealerApi";
import "./DealerContactForm.css";

const GOOGLE_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycby9mSCAYrAxJ6AI_cCeLURs73_Qku1OZd6XvY4mxbT5UC0z0h6t8FI2ecEeuEw2eVNcuQ/exec";

const DealerContactForm = () => {
    const { user } = useAuth();

    const [dealerName, setDealerName] = useState(
        user?.username || "Dealer"
    );

    const [formData, setFormData] = useState({
        email: "",
        subject: "",
        message: "",
    });

    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDealer = async () => {
            if (!user?.dealerId) {
                return;
            }

            try {
                const dealer = await dealerApi.getById(user.dealerId);

                setDealerName(
                    dealer?.dealerName ||
                    dealer?.name ||
                    user.username ||
                    "Dealer"
                );
            } catch (err) {
                console.error("Unable to load dealer details:", err);
            }
        };

        loadDealer();
    }, [user]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setSuccess("");
        setError("");

        if (!formData.email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        if (!formData.subject.trim()) {
            setError("Please enter a subject.");
            return;
        }

        if (!formData.message.trim()) {
            setError("Please enter your message.");
            return;
        }

        setSubmitting(true);

        try {
            const payload = {
                dealerName: dealerName,
                username: user?.username || "",
                email: formData.email.trim(),
                subject: formData.subject.trim(),
                message: formData.message.trim(),
            };

            await fetch(GOOGLE_SCRIPT_URL, {
                method: "POST",
                mode: "no-cors",
                headers: {
                    "Content-Type": "text/plain;charset=utf-8",
                },
                body: JSON.stringify(payload),
            });

            setSuccess(
                "Your message has been submitted successfully."
            );

            setFormData({
                email: "",
                subject: "",
                message: "",
            });
        } catch (err) {
            console.error("Contact form submission failed:", err);

            setError(
                "Unable to submit your message. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="dealer-contact-section">

            {/* LEFT SIDE */}

            <div className="dealer-contact-left">

                <h3>Contact Us</h3>

                <h2>
                    Get in Touch and
                    <br />
                    Let us make your
                    <br />
                    Business Grow
                </h2>

                <p>
                    Have a question, issue or request?
                    Contact the administration team and
                    we will get back to you.
                </p>

            </div>


            {/* RIGHT SIDE */}

            <div className="dealer-contact-right">

                <form
                    className="dealer-contact-form"
                    onSubmit={handleSubmit}
                >

                    {/* DEALER */}

                    <div className="dealer-contact-field">

                        <label>
                            Dealer
                        </label>

                        <input
                            type="text"
                            value={dealerName}
                            readOnly
                        />

                    </div>


                    {/* EMAIL */}

                    <div className="dealer-contact-field">

                        <label htmlFor="contact-email">
                            Email <span>*</span>
                        </label>

                        <input
                            id="contact-email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter your email"
                            disabled={submitting}
                        />

                    </div>


                    {/* SUBJECT */}

                    <div className="dealer-contact-field">

                        <label htmlFor="contact-subject">
                            Subject <span>*</span>
                        </label>

                        <input
                            id="contact-subject"
                            name="subject"
                            type="text"
                            value={formData.subject}
                            onChange={handleChange}
                            placeholder="Enter subject"
                            disabled={submitting}
                        />

                    </div>


                    {/* MESSAGE */}

                    <div className="dealer-contact-field">

                        <label htmlFor="contact-message">
                            Message <span>*</span>
                        </label>

                        <textarea
                            id="contact-message"
                            name="message"
                            value={formData.message}
                            onChange={handleChange}
                            placeholder="Enter your message"
                            rows="6"
                            disabled={submitting}
                        />

                    </div>


                    {/* ERROR */}

                    {error && (
                        <div className="dealer-contact-error">
                            {error}
                        </div>
                    )}


                    {/* SUCCESS */}

                    {success && (
                        <div className="dealer-contact-success">
                            {success}
                        </div>
                    )}


                    {/* SUBMIT */}

                    <button
                        type="submit"
                        className="dealer-contact-button"
                        disabled={submitting}
                    >
                        {submitting
                            ? "SUBMITTING..."
                            : "SUBMIT"}
                    </button>

                </form>

            </div>

        </section>
    );
};

export default DealerContactForm;