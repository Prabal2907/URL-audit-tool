import React, { useState } from "react";

export default function App() {
  const [url, setUrl] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAudit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setReport(null);

    try {// Change in this line
      const response = await fetch('https://url-audit-tool.onrender.com/api/audit', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate audit report.");
      }

      setReport(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>Web Page Auditor</h1>
        <p>
          Analyze HTTP status, SEO elements, and accessibility metrics in
          real-time.
        </p>
      </header>

      <form onSubmit={handleAudit} style={styles.form}>
        <input
          type="url"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          style={styles.input}
        />
        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? "Auditing..." : "Analyze URL"}
        </button>
      </form>

      {error && (
        <div style={styles.errorBox}>
          <strong>Audit Error:</strong> {error}
        </div>
      )}

      {report && (
        <div style={styles.reportCard}>
          <h2>Audit Results</h2>
          <p style={styles.targetUrl}>
            Target: <code>{report.url}</code>
          </p>

          <div style={styles.grid}>
            <div style={styles.metricCard}>
              <span style={styles.label}>HTTP Status</span>
              <span
                style={{
                  ...styles.value,
                  color: report.httpStatus === 200 ? "#16a34a" : "#d97706",
                }}
              >
                {report.httpStatus}
              </span>
            </div>

            <div style={styles.metricCard}>
              <span style={styles.label}>Response Time</span>
              <span style={styles.value}>{report.responseTimeMs} ms</span>
            </div>

            <div style={{ ...styles.metricCard, gridColumn: "span 2" }}>
              <span style={styles.label}>Page Title</span>
              <p style={styles.textContent}>{report.title}</p>
            </div>

            <div style={{ ...styles.metricCard, gridColumn: "span 2" }}>
              <span style={styles.label}>Meta Description</span>
              <p style={styles.textContent}>{report.metaDescription}</p>
            </div>

            <div style={styles.metricCard}>
              <span style={styles.label}>H1 Tag Count</span>
              <span style={styles.value}>
                {report.h1Count} {report.h1Count === 1 ? "✅" : "⚠️"}
              </span>
            </div>

            <div style={styles.metricCard}>
              <span style={styles.label}>Images Missing Alt</span>
              <span style={styles.value}>
                {report.imagesMissingAlt}{" "}
                {report.imagesMissingAlt === 0 ? "✅" : "⚠️"}
              </span>
            </div>

            <div style={{ ...styles.metricCard, gridColumn: "span 2" }}>
              <span style={styles.label}>Approximate Word Count</span>
              <span style={styles.value}>
                ~{report.wordCount.toLocaleString()} words
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "750px",
    margin: "40px auto",
    fontFamily: "system-ui, sans-serif",
    padding: "0 20px",
  },
  header: { textAlign: "center", marginBottom: "24px" },
  form: { display: "flex", gap: "10px", marginBottom: "24px" },
  input: {
    flex: 1,
    padding: "12px",
    fontSize: "16px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  },
  button: {
    padding: "12px 24px",
    fontSize: "16px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  errorBox: {
    padding: "14px",
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#dc2626",
    borderRadius: "6px",
    marginBottom: "20px",
  },
  reportCard: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    padding: "24px",
  },
  targetUrl: { wordBreak: "break-all", color: "#64748b" },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
    marginTop: "20px",
  },
  metricCard: {
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    padding: "16px",
    borderRadius: "6px",
  },
  label: {
    fontSize: "12px",
    textTransform: "uppercase",
    color: "#64748b",
    fontWeight: "bold",
  },
  value: {
    display: "block",
    fontSize: "20px",
    fontWeight: "bold",
    marginTop: "4px",
  },
  textContent: { margin: "6px 0 0 0", color: "#1e293b", fontSize: "15px" },
};
