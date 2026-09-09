const QuickAction = ({
                         title,
                         description,
                         icon: Icon,
                         onClick,
                     }) => {
    return (
        <button
            onClick={onClick}
            style={{
                width: "100%",
                border: "1px solid #e5e7eb",
                background: "#ffffff",
                borderRadius: "14px",
                padding: "18px",
                display: "flex",
                alignItems: "center",
                gap: "14px",
                textAlign: "left",
                cursor: "pointer",
            }}
        >
            <div
                style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "10px",
                    background: "#f3f4f6",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                }}
            >
                {Icon && <Icon size={20} />}
            </div>

            <div>
                <div
                    style={{
                        fontWeight: 600,
                        color: "#111827",
                    }}
                >
                    {title}
                </div>

                <div
                    style={{
                        marginTop: "3px",
                        fontSize: "13px",
                        color: "#6b7280",
                    }}
                >
                    {description}
                </div>
            </div>
        </button>
    );
};

export default QuickAction;