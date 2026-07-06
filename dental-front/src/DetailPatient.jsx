import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

function DetailPatient() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    nom: "", age: "", maladie: "", derniere_visite: "", description: ""
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [filenames, setFilenames] = useState([]);
  const [blobUrls, setBlobUrls] = useState({});

  const token = localStorage.getItem("auth_token");

  const loadFiles = async (patientId, names) => {
    const urls = {};
    for (let i = 0; i < names.length; i++) {
      try {
        const resp = await fetch(`http://localhost:8000/api/dossier-file/${patientId}/${i}`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const blob = await resp.blob();
        urls[i] = URL.createObjectURL(blob);
      } catch (e) {
        console.log("Erreur chargement fichier", i);
      }
    }
    setBlobUrls(urls);
  };

  useEffect(() => {
    if (!token) return;
    fetch(`http://localhost:8000/api/patient/${id}`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" }
    })
      .then(async (r) => {
        if (!r.ok) throw new Error("Patient introuvable");
        return r.json();
      })
      .then((data) => {
        setPatient(data);
        setForm({
          nom: data.nom || "",
          age: data.age || "",
          maladie: data.maladie || "",
          derniere_visite: data.derniere_visite
            ? data.derniere_visite.split(" ")[0]
            : "",
          description: data.description || ""
        });
        const names = (data.dossier || "").split(",").filter(Boolean);
        setFilenames(names);
        loadFiles(data.id, names);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, [id, token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess("");
    fetch(`http://localhost:8000/api/modifier-patient/${id}`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(form)
    })
      .then(async (r) => {
        if (!r.ok) throw new Error("Erreur lors de la modification");
        return r.json();
      })
      .then((data) => {
        setPatient(data.patient);
        setSuccess("Patient modifié avec succès");
        setSaving(false);
        setEditing(false);
      })
      .catch((e) => {
        setError(e.message);
        setSaving(false);
      });
  };

  if (loading) return <p>Chargement...</p>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!patient) return <p>Patient introuvable.</p>;

  const isImage = (name) => /\.(jpg|jpeg|png|gif|webp)$/i.test(name);

  return (
    <div>
      <Link to="/mes-patients" className="btn btn-outline-secondary btn-sm mb-3">
        ← Retour aux patients
      </Link>

      {success && <div className="alert alert-success">{success}</div>}

      <div className="card shadow-sm mb-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h4 className="mb-0">🦷 {patient.nom}</h4>
          <button
            className="btn btn-sm btn-outline-primary"
            onClick={() => { setEditing(!editing); setSuccess(""); }}
          >
            {editing ? "✕ Annuler" : "✏️ Modifier"}
          </button>
        </div>
        <div className="card-body">
          {editing ? (
            <form onSubmit={handleSave}>
              <div className="mb-3">
                <label className="form-label">Nom</label>
                <input
                  className="form-control"
                  name="nom"
                  value={form.nom}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Âge</label>
                <input
                  className="form-control"
                  name="age"
                  type="number"
                  value={form.age}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Maladie</label>
                <input
                  className="form-control"
                  name="maladie"
                  value={form.maladie}
                  onChange={handleChange}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Dernière visite</label>
                <input
                  className="form-control"
                  name="derniere_visite"
                  type="date"
                  value={form.derniere_visite}
                  onChange={handleChange}
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  name="description"
                  rows="3"
                  maxLength="450"
                  value={form.description}
                  onChange={handleChange}
                />
              </div>
              <button
                type="submit"
                className="btn btn-success"
                disabled={saving}
              >
                {saving ? "Enregistrement..." : "💾 Enregistrer"}
              </button>
            </form>
          ) : (
            <>
              <p><strong>🎂 Âge :</strong> {patient.age} ans</p>
              <p><strong>🩺 Maladie :</strong> {patient.maladie || "Aucune"}</p>
              <p><strong>📅 Dernière visite :</strong> {
                patient.derniere_visite
                  ? new Date(patient.derniere_visite).toLocaleDateString("fr-FR")
                  : "Jamais"
              }</p>
              {patient.description && (
                <p><strong>📝 Description :</strong> {patient.description}</p>
              )}
            </>
          )}
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header">
          <h5 className="mb-0">📁 Dossier médical ({filenames.length})</h5>
        </div>
        <div className="card-body">
          {filenames.length === 0 ? (
            <p className="text-muted mb-0">Aucun fichier.</p>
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
      </div>
    </div>
  );
}

export default DetailPatient;
