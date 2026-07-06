import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function MesRendezVous() {
  const [rdvs, setRdvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    fetch("http://localhost:8000/api/mes-rendezvous", {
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
        setRdvs(data);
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
        <h2 className="mb-0">📅 Mes rendez-vous</h2>
        <Link
          to="/ajouter-rendez-vous"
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

      {rdvs.length === 0 ? (
        <div className="card shadow-sm">
          <div className="card-body text-center py-5">
            <p className="text-muted mb-0">Aucun rendez-vous pour le moment.</p>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {rdvs.map((rdv) => (
            <div key={rdv.id} className="col-md-6">
              <Link
                to={`/detail-rendez-vous/${rdv.id}`}
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div className="card shadow-sm h-100 card-hover">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h5 className="mb-0">{rdv.nom}</h5>
                      <span className="badge bg-primary rounded-pill">
                        {new Date(rdv.date_debut).toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                        {" - "}
                        {new Date(rdv.date_fin).toLocaleTimeString("fr-FR", {
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </span>
                    </div>
                    <p className="text-muted mb-1">
                      <small>🎂 {rdv.age} ans &nbsp;·&nbsp; 📞 {rdv.tel}</small>
                    </p>
                    <p className="mb-0">
                      <small>
                        {new Date(rdv.date_debut).toLocaleDateString("fr-FR", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric"
                        })}
                      </small>
                    </p>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MesRendezVous;
