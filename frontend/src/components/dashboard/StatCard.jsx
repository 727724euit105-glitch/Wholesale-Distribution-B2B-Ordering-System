const StatCard = ({
                      title,
                      value,
                      subtitle,
                      icon: Icon,
                      onClick,
                  }) => {
    return (
        <div
            onClick={onClick}
            style={{
                background: "#ffffff",
                border: "1px solid #e5e7eb",
                borderRadius: "16px",
                padding: "22px",
                cursor: onClick ? "pointer" : "default",
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
            }}
            onMouseEnter={(e) => {
                if (onClick) {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow =
                        "0 10px 25px rgba(0,0,0,0.07)";
                }
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
            }}
        >
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                }}
            >
                <div>
                    <p
                        style={{
                            margin: 0,
                            color: "#6b7280",
                            fontSize: "14px",
                            fontWeight: 500,
                        }}
                    >
                        {title}
                    </p>

                    <h2
                        style={{
                            margin: "8px 0 4px",
                            fontSize: "28px",
                            color: "#111827",
                        }}
                    >
                        {value}
                    </h2>

                    {subtitle && (
                        <p
                            style={{
                                margin: 0,
                                color: "#9ca3af",
                                fontSize: "13px",
                            }}
                        >
                            {subtitle}
                        </p>
                    )}
                </div>

                <div
                    style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "12px",
                        background: "#f3f4f6",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    {Icon && <Icon size={21} />}
                </div>
            </div>
        </div>
    );
};

export default StatCard;