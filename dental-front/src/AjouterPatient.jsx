import { useState } from "react";
import { useNavigate } from "react-router-dom";

function AjouterPatient() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nom: "",
    age: "",
    maladie: "",
    derniere_visite: "",
    description: "",
  });
  const [fichiers, setFichiers] = useState([]);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFiles = (e) => {
    setFichiers([...e.target.files]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!form.nom || !form.age) {
      alert("Le nom et l'âge sont obligatoires.");
      return;
    }

    const token = localStorage.getItem("auth_token");

    const formData = new FormData();
    formData.append("nom", form.nom);
    formData.append("age", parseInt(form.age, 10));
    if (form.maladie) formData.append("maladie", form.maladie);
    if (form.derniere_visite) formData.append("derniere_visite", form.derniere_visite);
    if (form.description) formData.append("description", form.description);
    for (let i = 0; i < fichiers.length; i++) {
      formData.append("fichiers[]", fichiers[i]);
    }

    fetch("http://localhost:8000/api/ajouter-patient", {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}` },
      body: formData
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.message || "Erreur");
        return data;
      })
      .then(() => {
        navigate("/mes-patients");
      })
      .catch((e) => setError(e.message));
  };

  const removeFile = (i) => {
    setFichiers(fichiers.filter((_, idx) => idx !== i));
  };

  return (
    <div className="p-4">
      <div className="card shadow-sm">
        <div className="card-body p-4">
          <h2 className="mb-4">➕ Ajouter un patient</h2>

          {error && <div className="alert alert-danger py-2">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Nom *</label>
              <input
                name="nom"
                className="form-control"
                value={form.nom}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Âge *</label>
              <input
                name="age"
                type="number"
                className="form-control"
                value={form.age}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Maladie</label>
              <input
                name="maladie"
                className="form-control"
                value={form.maladie}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Dernière visite</label>
              <input
                name="derniere_visite"
                type="date"
                className="form-control"
                value={form.derniere_visite}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description</label>
              <textarea
                name="description"
                className="form-control"
                rows="2"
                value={form.description}
                onChange={handleChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Dossier (PDF, images…)</label>
              <input
                type="file"
                multiple={true}
                className="form-control"
                onChange={handleFiles}
                accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx"
              />
              <small className="text-muted">Maintenez Ctrl (ou Cmd ⌘) pour sélectionner plusieurs fichiers.</small>
              {fichiers.length > 0 && (
                <div className="mt-2">
                  {fichiers.map((f, i) => (
                    <div key={i} className="d-flex align-items-center gap-2 mb-1">
                      <small className="text-muted">{f.name}</small>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger py-0"
                        onClick={() => removeFile(i)}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-success">
              ✅ Enregistrer
            </button>

            <button
              type="button"
              className="btn btn-secondary ms-2"
              onClick={() => navigate("/mes-patients")}
            >
              Annuler
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AjouterPatient;
