import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/http.js";

function ContractDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contract, setContract] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest(`/contracts/${encodeURIComponent(id)}`)
      .then(({ contract: savedContract }) => {
        if (active) {
          setContract(savedContract);
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError.message);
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
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Delete this saved review and its extracted text? This cannot be undone.")) {
      return;
    }

    setError("");
    setIsDeleting(true);
    try {
      await apiRequest(`/contracts/${encodeURIComponent(id)}`, { method: "DELETE" });
      navigate("/", { replace: true });
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <p className="empty-panel" role="status">Loading contract review…</p>;
  }
  if (error && !contract) {
    return (
      <section className="page-content">
        <p className="notice notice-error" role="alert">{error}</p>
        <Link className="button button-secondary" to="/">Back to reviews</Link>
      </section>
    );
  }
  if (!contract) {
    return null;
  }

  return (
    <div className="page-content">
      <Link className="back-link" to="/">← All reviews</Link>
      <section className="detail-heading" aria-labelledby="contract-heading">
        <div className="detail-title">
          <span className="document-icon document-icon-large" aria-hidden="true">▤</span>
          <div>
            <p className="eyebrow">CONTRACT REVIEW</p>
            <h1 id="contract-heading">{contract.originalName}</h1>
            <p className="muted-copy">
              Reviewed {new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(
                new Date(contract.createdAt),
              )}
            </p>
          </div>
        </div>
        <button
          className="button button-quiet button-danger"
          disabled={isDeleting}
          onClick={handleDelete}
          type="button"
        >
          {isDeleting ? "Deleting…" : "Delete review"}
        </button>
      </section>

      {error && <p className="notice notice-error" role="alert">{error}</p>}

      <section className="score-panel" aria-labelledby="score-heading">
        <div className="score-number">
          <span className={`risk-badge risk-${contract.riskLevel}`}>
            {contract.riskLevel} risk
          </span>
          <strong aria-label={`Risk score ${contract.riskScore} out of 100`}>
            {contract.riskScore}<small>/100</small>
          </strong>
        </div>
        <div className="score-copy">
          <p className="eyebrow">RULE-BASED SCREENING</p>
          <h2 id="score-heading">Potential risk indicators</h2>
          <p>
            This score reflects keyword matches and clauses not detected in extracted text.
            It is a demo heuristic, not a legal opinion or substitute for professional review.
          </p>
        </div>
      </section>

      <section className="clauses-section" aria-labelledby="clauses-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FOUR AREAS CHECKED</p>
            <h2 id="clauses-heading">Key clauses</h2>
          </div>
        </div>
        <div className="clause-grid">
          {contract.clauses.map((clause) => (
            <article className={`clause-card clause-${clause.type}`} key={clause.type}>
              <div className="clause-heading">
                <div>
                  <h3>{clause.title}</h3>
                  <span className={clause.present ? "presence-found" : "presence-missing"}>
                    {clause.present ? "Detected" : "Not detected"}
                  </span>
                </div>
                <span className={`risk-badge risk-${clause.riskScore >= 60 ? "high" : clause.riskScore >= 30 ? "moderate" : "low"}`}>
                  Score {clause.riskScore}
                </span>
              </div>
              {clause.excerpt ? (
                <blockquote className="clause-excerpt">
                  <mark>{clause.excerpt}</mark>
                </blockquote>
              ) : (
                <p className="muted-copy">No matching text was found in the extracted document.</p>
              )}
              {clause.flags.length > 0 && (
                <ul className="flag-list">
                  {clause.flags.map((flag) => (
                    <li className={`flag-${flag.severity}`} key={flag.label}>
                      <span aria-hidden="true">!</span>
                      {flag.label}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </section>

      <p className="legal-note">
        Analyzer: {contract.analyzer}. Review results can miss context, negation, or clauses expressed
        using different wording. Consult a qualified legal professional for decisions.
      </p>
    </div>
  );
}

export default ContractDetail;
