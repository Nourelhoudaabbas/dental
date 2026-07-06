import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function MesPatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    fetch("http://localhost:8000/api/mes-patients", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    })
      .then(async (r) => {
        if (!r.ok) throw new Error("Erreur lors du chargement");
        return r.json();
      })
      .then((data) => {
        setPatients(data);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Chargement...</p>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">👥 Mes patients</h2>
        <Link
          to="/ajouter-patient"
          className="btn rounded-circle d-flex align-items-center justify-content-center shadow"
          style={{
            width: 48,
            height: 48,
            background: "linear-gradient(135deg, #63d69f, #3bca8a)",
            border: "none",
            fontSize: 24,
            color: "#fff",
            transition: "transform 0.2s, box-shadow 0.2s"
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = "scale(1.1)";
            e.target.style.boxShadow = "0 6px 20px rgba(59, 202, 138, 0.5)";
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = "scale(1)";
            e.target.style.boxShadow = "";
          }}
        >
          +
        </Link>
      </div>

      {patients.length === 0 ? (
        <div className="card shadow-sm">
          <div className="card-body text-center py-5">
            <p className="text-muted mb-0">Aucun patient pour le moment.</p>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {patients.map((p) => (
            <div key={p.id} className="col-md-4">
              <div className="card shadow-sm h-100 card-hover">
                <div className="card-body">
                  <h5 className="card-title">{p.nom}</h5>
                  <p className="card-text mb-1">
                    <small className="text-muted">🎂 Âge : {p.age} ans</small>
                  </p>
                  <p className="card-text mb-1">
                    <small className="text-muted">🩺 Maladie : {p.maladie || "Aucune"}</small>
                  </p>
                  <p className="card-text mb-1">
                    <small className="text-muted">
                      📅 Dernière visite : {p.derniere_visite
                        ? new Date(p.derniere_visite).toLocaleDateString("fr-FR")
                        : "Jamais"}
                    </small>
                  </p>
                  {p.description && (
                    <p className="card-text mt-2">
                      <small>{p.description}</small>
                    </p>
                  )}
                  <div className="d-flex gap-2 mt-2">
                    <Link
                      to={`/detail-patient/${p.id}`}
                      className="btn btn-sm btn-outline-primary"
                    >
                      🔍 Détails
                    </Link>
                    <Link
                      to={`/dossier-patient/${p.id}`}
                      className="btn btn-sm btn-outline-info"
                    >
                      📁 Voir dossier
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MesPatients;
