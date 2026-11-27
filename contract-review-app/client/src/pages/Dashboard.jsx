import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/http.js";

function riskLabel(level) {
  return level.charAt(0).toUpperCase() + level.slice(1);
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function Dashboard() {
  const navigate = useNavigate();
  const [contracts, setContracts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 0, total: 0 });
  const [page, setPage] = useState(1);
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError("");
    apiRequest(`/contracts?page=${page}&limit=10`)
      .then(({ contracts: savedContracts, pagination: pageInfo }) => {
        if (active) {
          setContracts(savedContracts);
          setPagination(pageInfo);
        }
      })
      .catch((loadError) => {
        if (active) {
          setLoadError(loadError.message);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [page, retryCount]);

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!file) {
      setUploadError("Choose a PDF or DOCX file to review.");
      return;
    }

    setUploadError("");
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const { contract } = await apiRequest("/contracts", {
        method: "POST",
        body: formData,
      });
      navigate(`/contracts/${contract._id}`);
    } catch (uploadError) {
      setUploadError(uploadError.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="page-content">
      <section className="page-heading" aria-labelledby="dashboard-heading">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1 id="dashboard-heading">Contract reviews</h1>
          <p className="muted-copy">
            Upload a contract to find key clauses and potential risk indicators.
          </p>
        </div>
        <span className="count-chip">{pagination.total} saved</span>
      </section>

      <section className="upload-panel" aria-labelledby="upload-heading">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">NEW REVIEW</p>
            <h2 id="upload-heading">Choose a contract</h2>
          </div>
          <span className="upload-icon" aria-hidden="true">↑</span>
        </div>
        <form className="upload-form" onSubmit={handleUpload}>
          <label className="file-picker" htmlFor="contract-file">
            <span className="file-picker-title">
              {file ? file.name : "Select a PDF or DOCX file"}
            </span>
            <span className="field-hint">Up to 10 MB · Scanned PDFs are not OCR-processed</span>
            <input
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              id="contract-file"
              name="file"
              onChange={(event) => {
                setFile(event.target.files?.[0] ?? null);
                setUploadError("");
              }}
              type="file"
            />
          </label>
          <button className="button button-primary" disabled={isUploading} type="submit">
            {isUploading ? "Analyzing…" : "Review contract"}
          </button>
        </form>
        {uploadError && <p className="notice notice-error" role="alert">{uploadError}</p>}
        <p className="privacy-note">
          The original file is processed in memory and discarded. Extracted text and review
          results are saved to your account.
        </p>
      </section>

      <section className="reviews-section" aria-labelledby="saved-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">RECENT ACTIVITY</p>
            <h2 id="saved-heading">Saved reviews</h2>
          </div>
        </div>
        {loadError ? (
          <div className="empty-panel">
            <p className="notice notice-error" role="alert">{loadError}</p>
            <button
              className="button button-secondary"
              disabled={isLoading}
              onClick={() => setRetryCount((current) => current + 1)}
              type="button"
            >
              Retry loading reviews
            </button>
          </div>
        ) : isLoading ? (
          <p className="empty-panel" role="status">Loading saved reviews…</p>
        ) : contracts.length === 0 ? (
          <div className="empty-panel">
            <span className="empty-icon" aria-hidden="true">▤</span>
            <h3>No reviews yet</h3>
            <p>Your saved contract reviews will appear here.</p>
          </div>
        ) : (
          <ul className="review-list">
            {contracts.map((contract) => (
              <li key={contract._id}>
                <Link
                  className={`review-row risk-row-${contract.riskLevel}`}
                  to={`/contracts/${contract._id}`}
                >
                  <span className="document-icon" aria-hidden="true">▤</span>
                  <span className="review-summary">
                    <strong>{contract.originalName}</strong>
                    <span>{formatDate(contract.createdAt)}</span>
                  </span>
                  <span className={`risk-badge risk-${contract.riskLevel}`}>
                    {riskLabel(contract.riskLevel)} risk
                  </span>
                  <span className="review-score">{contract.riskScore}<small>/100</small></span>
                  <span className="review-arrow" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {pagination.pages > 1 && (
          <nav className="pagination" aria-label="Review pages">
            <button
              className="button button-secondary"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((current) => current - 1)}
              type="button"
            >
              Previous
            </button>
            <span aria-live="polite">
              Page {pagination.page} of {pagination.pages}
            </span>
            <button
              className="button button-secondary"
              disabled={page >= pagination.pages || isLoading}
              onClick={() => setPage((current) => current + 1)}
              type="button"
            >
              Next
            </button>
          </nav>
        )}
      </section>
      <p className="legal-note">
        Clausewise uses a local keyword-based demo analyzer. Its scores and flags are informational,
        can be inaccurate or incomplete, and are not legal advice.
      </p>
    </div>
  );
}

export default Dashboard;
