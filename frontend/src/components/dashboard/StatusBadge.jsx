const StatusBadge = ({ status }) => {
    const normalized = String(status || "").toUpperCase();

    const styles = {
        PENDING: {
            background: "#fff7ed",
            color: "#c2410c",
        },
        CONFIRMED: {
            background: "#eff6ff",
            color: "#1d4ed8",
        },
        SUCCESS: {
            background: "#ecfdf5",
            color: "#047857",
        },
        COMPLETED: {
            background: "#ecfdf5",
            color: "#047857",
        },
        APPROVED: {
            background: "#ecfdf5",
            color: "#047857",
        },
        REJECTED: {
            background: "#fef2f2",
            color: "#b91c1c",
        },
        CANCELLED: {
            background: "#f3f4f6",
            color: "#4b5563",
        },
    };

    const style = styles[normalized] || {
        background: "#f3f4f6",
        color: "#4b5563",
    };

    return (
        <span
            style={{
                display: "inline-flex",
                padding: "5px 10px",
                borderRadius: "999px",
                fontSize: "12px",
                fontWeight: 600,
                ...style,
            }}
        >
      {normalized || "UNKNOWN"}
    </span>
    );
};

export default StatusBadge;