import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

function DossierPatient() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [filenames, setFilenames] = useState([]);
  const [blobUrls, setBlobUrls] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("auth_token");

    fetch("http://localhost:8000/api/mes-patients", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    })
      .then(r => r.json())
      .then(async (patients) => {
        const p = patients.find(pat => pat.id == id);
        if (!p) throw new Error("Patient introuvable");
        setPatient(p);

        const names = (p.dossier || "").split(",").filter(Boolean);
        setFilenames(names);

        const urls = {};
        for (let i = 0; i < names.length; i++) {
          try {
            const resp = await fetch(`http://localhost:8000/api/dossier-file/${id}/${i}`, {
              headers: { "Authorization": `Bearer ${token}` }
            });
            const blob = await resp.blob();
            urls[i] = URL.createObjectURL(blob);
          } catch (e) {
            console.log("Erreur chargement fichier", i);
          }
        }
        setBlobUrls(urls);
        setLoading(false);
      })
      .catch(e => {
        console.log(e);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <p>Chargement...</p>;
  if (!patient) return <div className="alert alert-danger">Patient introuvable.</div>;

  const isImage = (name) => /\.(jpg|jpeg|png|gif|webp)$/i.test(name);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">📁 Dossier de {patient.nom}</h2>
        <Link to="/mes-patients" className="btn btn-outline-secondary">← Retour</Link>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <p className="mb-1"><strong>Âge :</strong> {patient.age} ans</p>
          <p className="mb-1"><strong>Maladie :</strong> {patient.maladie || "Aucune"}</p>
          {patient.description && <p className="mb-0"><strong>Description :</strong> {patient.description}</p>}
        </div>
      </div>

      <h5 className="mb-3">Fichiers ({filenames.length})</h5>

      {filenames.length === 0 ? (
        <div className="card shadow-sm">
          <div className="card-body text-center py-5">
            <p className="text-muted mb-0">Aucun fichier dans le dossier.</p>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {filenames.map((name, i) => {
            const blobUrl = blobUrls[i];
            const showImage = blobUrl && isImage(name);
            return (
              <div key={i} className="col-md-4 col-lg-3">
                <div className="card shadow-sm h-100">
                  {showImage ? (
                    <img
                      src={blobUrl}
                      alt={name}
                      className="card-img-top"
                      style={{ height: 160, objectFit: "cover" }}
                    />
                  ) : (
                    <div
                      className="d-flex align-items-center justify-content-center"
                      style={{ height: 160, background: "#f8f9fa" }}
                    >
                      <span style={{ fontSize: 48 }}>📄</span>
                    </div>
                  )}
                  <div className="card-body p-2">
                    <small className="text-muted d-block text-truncate">{name}</small>
                    {blobUrl && (
                      <a
                        href={blobUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline-primary mt-1 w-100"
                      >
                        {showImage ? "👁️ Voir" : "📥 Télécharger"}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default DossierPatient;
