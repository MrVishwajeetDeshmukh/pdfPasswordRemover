import { useState, useRef, useCallback } from "react";

const API_URL = "/api/remove-password";

const EyeOpenIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

const EyeClosedIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
);

const LockIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
);

const FileIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e8ff47" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
    </svg>
);

const XIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);

const CheckIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
    </svg>
);

const AlertIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
);

function formatBytes(b) {
    if (b < 1024) return b + " B";
    if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
    return (b / 1048576).toFixed(2) + " MB";
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Syne:wght@400;600;700;800&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: #0a0a0a;
    color: #f0f0f0;
    font-family: 'DM Mono', monospace;
    min-height: 100vh;
    overflow-x: hidden;
  }

  body::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(rgba(232,255,71,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(232,255,71,0.03) 1px, transparent 1px);
    background-size: 40px 40px;
    pointer-events: none;
    z-index: 0;
  }

  body::after {
    content: '';
    position: fixed;
    top: -20%; right: -10%;
    width: 600px; height: 600px;
    background: radial-gradient(circle, rgba(232,255,71,0.06) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
  }

  @keyframes fadeDown {
    from { opacity: 0; transform: translateY(-16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }
  @keyframes indeterminate {
    0%   { transform: translateX(-150%); }
    100% { transform: translateX(350%); }
  }
  @keyframes slideIn {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }
`;

export default function PDFUnlock() {
    const [file, setFile] = useState(null);
    const [password, setPassword] = useState("");
    const [showPw, setShowPw] = useState(false);
    const [dragging, setDragging] = useState(false);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null); // { type: 'success'|'error', msg: string }
    const fileInputRef = useRef(null);

    const handleFile = useCallback((f) => {
        if (!f) return;
        if (f.type !== "application/pdf") {
            setStatus({ type: "error", msg: "Please select a valid PDF file." });
            return;
        }
        setFile(f);
        setStatus(null);
    }, []);

    const clearFile = () => {
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
    const onDragLeave = () => setDragging(false);
    const onDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        handleFile(e.dataTransfer.files[0]);
    };

    const canSubmit = file && password.trim() && !loading;

    const handleSubmit = async () => {
        if (!canSubmit) return;
        setStatus(null);
        setLoading(true);

        const formData = new FormData();
        formData.append("file", file);
        formData.append("password", password);

        try {
            const res = await fetch(API_URL, { method: "POST", body: formData });

            if (!res.ok) {
                let errMsg = `Server error (${res.status})`;
                try {
                    const errData = await res.json();
                    errMsg = errData.error || errData.message || errMsg;
                } catch (_) { }
                throw new Error(errMsg);
            }

            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "processed_" + file.name;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            setStatus({ type: "success", msg: `Done! "processed_${file.name}" downloaded.` });
        } catch (err) {
            setStatus({ type: "error", msg: err.message || "Something went wrong. Is the server running?" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <style>{styles}</style>

            <div style={{
                position: "relative", zIndex: 1,
                minHeight: "100vh",
                display: "flex", flexDirection: "column", alignItems: "center",
                padding: "60px 24px 80px",
            }}>

                {/* Header */}
                <div style={{
                    width: "100%", maxWidth: 560,
                    marginBottom: 56,
                    animation: "fadeDown 0.6s ease both",
                }}>
                    <div style={{
                        display: "inline-flex", alignItems: "center", gap: 6,
                        background: "rgba(232,255,71,0.08)",
                        border: "1px solid rgba(232,255,71,0.2)",
                        color: "#e8ff47",
                        fontFamily: "'DM Mono', monospace",
                        fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase",
                        padding: "5px 10px", borderRadius: 2, marginBottom: 20,
                    }}>
                        <span style={{
                            width: 6, height: 6, background: "#e8ff47",
                            borderRadius: "50%", display: "inline-block",
                            animation: "pulse 2s ease infinite",
                        }} />
                        PDF Utility · v1.0
                    </div>
                    <h1 style={{
                        fontFamily: "'Syne', sans-serif",
                        fontSize: "clamp(36px, 6vw, 56px)",
                        fontWeight: 800, lineHeight: 1.0,
                        letterSpacing: "-0.02em", color: "#f0f0f0",
                        marginBottom: 12,
                    }}>
                        Unlock your<br />
                        <span style={{ color: "#e8ff47" }}>PDF.</span>
                    </h1>
                    <p style={{ fontSize: 13, color: "#666", lineHeight: 1.7, letterSpacing: "0.01em" }}>
                        Drop a password-protected PDF, enter its password,<br />
                        and download the decrypted file instantly.
                    </p>
                </div>

                {/* Card */}
                <div style={{
                    width: "100%", maxWidth: 560,
                    background: "#111",
                    border: "1px solid #222",
                    borderRadius: 4, overflow: "hidden",
                    animation: "fadeUp 0.6s ease 0.1s both",
                }}>
                    {/* Mac-style title bar */}
                    <div style={{
                        display: "flex", alignItems: "center", gap: 8,
                        padding: "14px 20px",
                        borderBottom: "1px solid #222",
                        background: "rgba(255,255,255,0.02)",
                    }}>
                        {[["#ff5f57"], ["#febc2e"], ["#28c840"]].map(([color], i) => (
                            <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
                        ))}
                        <div style={{
                            flex: 1, textAlign: "center",
                            fontSize: 11, color: "#666", letterSpacing: "0.08em",
                        }}>
                            POST /api/remove-password
                        </div>
                    </div>

                    <div style={{ padding: 32 }}>

                        {/* Drop zone or File pill */}
                        {!file ? (
                            <div
                                onDragOver={onDragOver}
                                onDragLeave={onDragLeave}
                                onDrop={onDrop}
                                onClick={() => fileInputRef.current?.click()}
                                style={{
                                    position: "relative",
                                    border: `1px ${dragging ? "solid" : "dashed"} ${dragging ? "#e8ff47" : "#3a3a3a"}`,
                                    borderRadius: 3,
                                    padding: "40px 24px",
                                    textAlign: "center",
                                    cursor: "pointer",
                                    marginBottom: 24,
                                    background: dragging ? "rgba(232,255,71,0.03)" : "transparent",
                                    transition: "all 0.25s ease",
                                }}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".pdf"
                                    style={{ display: "none" }}
                                    onChange={e => handleFile(e.target.files[0])}
                                />
                                {/* PDF Upload SVG */}
                                <div style={{ width: 48, height: 48, margin: "0 auto 16px" }}>
                                    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
                                        <rect x="8" y="4" width="28" height="36" rx="2" fill="none" stroke="#3a3a3a" strokeWidth="1.5" />
                                        <rect x="8" y="4" width="28" height="36" rx="2" fill="none" stroke="#e8ff47" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.4" />
                                        <path d="M28 4v10h8" stroke="#3a3a3a" strokeWidth="1.5" />
                                        <circle cx="24" cy="27" r="5" fill="none" stroke="#e8ff47" strokeWidth="1.5" opacity="0.7" />
                                        <path d="M24 22v-5M21 20l3-3 3 3" stroke="#e8ff47" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
                                    </svg>
                                </div>
                                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 15, fontWeight: 600, color: "#f0f0f0", marginBottom: 6 }}>
                                    Drop PDF here or click to browse
                                </div>
                                <div style={{ fontSize: 11, color: "#666", letterSpacing: "0.04em" }}>
                                    Accepts .pdf · Any size
                                </div>
                            </div>
                        ) : (
                            <div style={{
                                display: "flex", alignItems: "center", gap: 14,
                                background: "rgba(232,255,71,0.05)",
                                border: "1px solid rgba(232,255,71,0.2)",
                                borderRadius: 3, padding: "14px 16px",
                                marginBottom: 24,
                                animation: "slideIn 0.3s ease",
                            }}>
                                <div style={{
                                    width: 36, height: 36,
                                    background: "rgba(232,255,71,0.1)",
                                    borderRadius: 2,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    flexShrink: 0,
                                }}>
                                    <FileIcon />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{
                                        fontSize: 13, fontWeight: 500, color: "#f0f0f0",
                                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                                    }}>
                                        {file.name}
                                    </div>
                                    <div style={{ fontSize: 11, color: "#666", marginTop: 2 }}>
                                        {formatBytes(file.size)}
                                    </div>
                                </div>
                                <button
                                    onClick={clearFile}
                                    style={{
                                        background: "none", border: "none", cursor: "pointer",
                                        color: "#666", padding: 4, borderRadius: 2,
                                        display: "flex", transition: "color 0.2s",
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.color = "#ff4747"}
                                    onMouseLeave={e => e.currentTarget.style.color = "#666"}
                                >
                                    <XIcon />
                                </button>
                            </div>
                        )}

                        {/* Password */}
                        <div style={{ marginBottom: 24 }}>
                            <label style={{
                                display: "block", fontSize: 11,
                                letterSpacing: "0.1em", textTransform: "uppercase",
                                color: "#666", marginBottom: 8,
                            }}>
                                PDF Password
                            </label>
                            <div style={{ position: "relative" }}>
                                <input
                                    type={showPw ? "text" : "password"}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    onKeyDown={e => e.key === "Enter" && canSubmit && handleSubmit()}
                                    placeholder="Enter the PDF password…"
                                    autoComplete="off"
                                    style={{
                                        width: "100%",
                                        background: "rgba(255,255,255,0.03)",
                                        border: "1px solid #3a3a3a",
                                        borderRadius: 3,
                                        padding: "12px 44px 12px 14px",
                                        fontFamily: "'DM Mono', monospace",
                                        fontSize: 14, color: "#f0f0f0",
                                        outline: "none",
                                        letterSpacing: "0.05em",
                                        transition: "border-color 0.2s, background 0.2s",
                                    }}
                                    onFocus={e => {
                                        e.target.style.borderColor = "#e8ff47";
                                        e.target.style.background = "rgba(232,255,71,0.03)";
                                    }}
                                    onBlur={e => {
                                        e.target.style.borderColor = "#3a3a3a";
                                        e.target.style.background = "rgba(255,255,255,0.03)";
                                    }}
                                />
                                <button
                                    onClick={() => setShowPw(v => !v)}
                                    style={{
                                        position: "absolute", right: 12,
                                        top: "50%", transform: "translateY(-50%)",
                                        background: "none", border: "none",
                                        cursor: "pointer", color: "#666",
                                        padding: 4, display: "flex",
                                        transition: "color 0.2s",
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.color = "#f0f0f0"}
                                    onMouseLeave={e => e.currentTarget.style.color = "#666"}
                                >
                                    {showPw ? <EyeClosedIcon /> : <EyeOpenIcon />}
                                </button>
                            </div>
                        </div>

                        {/* Submit button */}
                        <button
                            onClick={handleSubmit}
                            disabled={!canSubmit}
                            style={{
                                width: "100%",
                                background: canSubmit ? "#e8ff47" : "#e8ff47",
                                color: "#0a0a0a",
                                border: "none", borderRadius: 3,
                                padding: 14,
                                fontFamily: "'Syne', sans-serif",
                                fontSize: 15, fontWeight: 700,
                                letterSpacing: "0.02em",
                                cursor: canSubmit ? "pointer" : "not-allowed",
                                opacity: canSubmit ? 1 : 0.4,
                                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                                transition: "all 0.2s ease",
                                position: "relative", overflow: "hidden",
                            }}
                            onMouseEnter={e => {
                                if (!canSubmit) return;
                                e.currentTarget.style.background = "#c8df27";
                                e.currentTarget.style.transform = "translateY(-1px)";
                                e.currentTarget.style.boxShadow = "0 8px 24px rgba(232,255,71,0.25)";
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.background = "#e8ff47";
                                e.currentTarget.style.transform = "translateY(0)";
                                e.currentTarget.style.boxShadow = "none";
                            }}
                        >
                            {loading ? (
                                <div style={{
                                    width: 16, height: 16,
                                    border: "2px solid rgba(0,0,0,0.3)",
                                    borderTopColor: "#000",
                                    borderRadius: "50%",
                                    animation: "spin 0.6s linear infinite",
                                }} />
                            ) : (
                                <>
                                    <LockIcon />
                                    Remove Password
                                </>
                            )}
                        </button>

                        {/* Progress bar */}
                        {loading && (
                            <div style={{ marginTop: 20, animation: "fadeIn 0.3s ease" }}>
                                <div style={{
                                    fontSize: 11, color: "#666",
                                    marginBottom: 8, display: "flex", justifyContent: "space-between",
                                }}>
                                    <span>Removing password…</span>
                                </div>
                                <div style={{
                                    height: 2, background: "#222",
                                    borderRadius: 1, overflow: "hidden",
                                }}>
                                    <div style={{
                                        height: "100%", background: "#e8ff47",
                                        width: "40%", borderRadius: 1,
                                        animation: "indeterminate 1.4s ease infinite",
                                    }} />
                                </div>
                            </div>
                        )}

                        {/* Status banner */}
                        {status && (
                            <div style={{
                                marginTop: 20,
                                padding: "12px 16px",
                                borderRadius: 3,
                                fontSize: 12, letterSpacing: "0.04em",
                                display: "flex", alignItems: "flex-start", gap: 10,
                                animation: "slideIn 0.3s ease",
                                ...(status.type === "error"
                                    ? { background: "rgba(255,71,71,0.08)", border: "1px solid rgba(255,71,71,0.25)", color: "#ff8a8a" }
                                    : { background: "rgba(71,255,178,0.08)", border: "1px solid rgba(71,255,178,0.25)", color: "#47ffb2" }),
                            }}>
                                <span style={{ flexShrink: 0, marginTop: 1 }}>
                                    {status.type === "error" ? <AlertIcon /> : <CheckIcon />}
                                </span>
                                <span>{status.msg}</span>
                            </div>
                        )}

                        {/* Info row */}
                        <div style={{
                            display: "flex", gap: 16,
                            marginTop: 28, paddingTop: 24,
                            borderTop: "1px solid #222",
                        }}>
                            {[
                                ["Processing", "In-Memory"],
                                ["Storage", "None"],
                                ["Engine", "pdfcpu + Fiber"],
                            ].map(([key, val]) => (
                                <div key={key} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                                    <span style={{ fontSize: 10, color: "#666", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                                        {key}
                                    </span>
                                    <span style={{ fontSize: 12, color: "#e8ff47", fontWeight: 500 }}>
                                        {val}
                                    </span>
                                </div>
                            ))}
                        </div>

                    </div>
                </div>

                {/* Footer */}
                <div style={{
                    marginTop: 48, textAlign: "center",
                    animation: "fadeUp 0.6s ease 0.3s both",
                }}>
                    <p style={{ fontSize: 11, color: "#666", letterSpacing: "0.05em" }}>
                        PDF Unlock · Built with{" "}
                        <a href="#" style={{ color: "#e8ff47", textDecoration: "none" }}>Go Fiber</a>
                        {" "}+{" "}
                        <a href="#" style={{ color: "#e8ff47", textDecoration: "none" }}>pdfcpu</a>
                    </p>
                </div>
            </div>
        </>
    );
}
